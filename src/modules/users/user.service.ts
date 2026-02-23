import { NextFunction, Request, Response } from "express";
import { userRepository } from "../../DB/repositories/user.repository";
import userModel, { AccountStatus } from "../../DB/models/user.model";
import { GenerateOTP } from "../../service/sendOtp";
import { Compare, Hash } from "../../utils/hash";
import { otpRepository } from "../../DB/repositories/otp.repository";
import otpModel from "../../DB/models/otp.model";
import { sendWhatsAppOTP } from "../../service/sendwhatsApp";
import { generateToken } from "../../utils/token";
import { v4 as uuidv4 } from "uuid";
import AppError from "../../utils/classError";
import { SendOtpSchemaType, VerifyOtpSchemaType } from "./user.validation";

class UserService {
  private _userModel = new userRepository(userModel);
  private _otpModel = new otpRepository(otpModel);

  constructor() {}

  //*************** send otp ***************
  sendOtp = async (req: Request, res: Response, next: NextFunction) => {
    const { phone }: SendOtpSchemaType = req.body;

    const existingOtp = await this._otpModel.findOne({ phone });

    // Check if blocked
    if (existingOtp?.blockedUntil && existingOtp.blockedUntil > new Date()) {
      throw new AppError(
        `Too many attempts. Try again after ${existingOtp.blockedUntil}`,
        403,
      );
    }

    // Check if OTP still valid (prevent spam)
    if (existingOtp?.expireAt && existingOtp.expireAt > new Date()) {
      throw new AppError("You can request a new OTP after 2 minutes", 400);
    }

    const otp = await GenerateOTP();
    const hashedOTP = await Hash(String(otp));

    // Create or update OTP record
    await this._otpModel.findOneAndUpdate(
      { phone },
      {
        otp: hashedOTP,
        expireAt: new Date(Date.now() + 2 * 60 * 1000), // 2 minutes
        attempts: 0, // reset attempts
        blockedUntil: null, // remove old block if exists
      },
      { upsert: true, new: true },
    );

    // Send OTP via WhatsApp
    await sendWhatsAppOTP(phone, String(otp));

    return res.status(200).json({ message: "OTP sent successfully" });
  };

  //   //************ verify otp *****************
  // verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
  //   const { phone, otp } : VerifyOtpSchemaType = req.body;

  //   const otpRecord = await this._otpModel.findOne({ phone });

  //   if (!otpRecord) {
  //     throw new AppError("Invalid or expired OTP", 400);
  //   }

  //   // Compare hashed OTP
  //   const isMatch = await Compare(String(otp), otpRecord.otp);

  //   if (!isMatch) {
  //     const newAttempts = otpRecord.attempts + 1;

  //     // if attempts >= 5, block for 1 Day
  //     if (newAttempts >= 5) {
  //       await this._otpModel.findOneAndUpdate(
  //         { phone },
  //         {
  //           attempts: newAttempts,
  //           blockedUntil: new Date(Date.now() + 24 *60 * 60 * 1000), //  1 Day block
  //         }
  //       );
  //       throw new AppError("Too many wrong attempts. You are blocked for 1 Day.", 403);
  //     }

  //     await this._otpModel.findOneAndUpdate(
  //       { phone },
  //       { attempts: newAttempts }
  //     );

  //     throw new AppError(`Invalid OTP. Attempts left: ${5 - newAttempts}`, 400);
  //   }

  //   // OTP Correct
  //   await this._otpModel.deleteOne({ phone });

  //   const jwtid = uuidv4()
  //     const access_token = await generateToken({
  //       payload: { phone },
  //       signature: process.env.ACCESS_TOKEN_USER!,
  //       options: { expiresIn: "1y", jwtid }
  //     }
  //     )
  //     const refresh_token = await generateToken({
  //       payload: { phone },
  //       signature: process.env.REFRESH_TOKEN_USER!,
  //       options: { expiresIn: "1y", jwtid }
  //     })

  //   return res.status(200).json({ message: "OTP verified successfully", access_token, refresh_token });
  // }
  //************ verify otp *****************
  verifyOtp = async (req: Request, res: Response, next: NextFunction) => {
    const { phone, otp }: VerifyOtpSchemaType = req.body;

    const otpRecord = await this._otpModel.findOne({ phone });

    if (!otpRecord) {
      throw new AppError("Invalid or expired OTP", 400);
    }

    const isMatch = await Compare(String(otp), otpRecord.otp);

    if (!isMatch) {
      const newAttempts = otpRecord.attempts + 1;

      if (newAttempts >= 5) {
        await this._otpModel.findOneAndUpdate(
          { phone },
          {
            attempts: newAttempts,
            blockedUntil: new Date(Date.now() + 24 * 60 * 60 * 1000),
          },
        );
        throw new AppError(
          "Too many wrong attempts. You are blocked for 1 Day.",
          403,
        );
      }

      await this._otpModel.findOneAndUpdate(
        { phone },
        { attempts: newAttempts },
      );

      throw new AppError(`Invalid OTP. Attempts left: ${5 - newAttempts}`, 400);
    }

    // OTP Correct
    await this._otpModel.deleteOne({ phone });

    // 🔍 Check if user already exists
    const existingUser = await this._userModel.findOne({ phone });

    const jwtid = uuidv4();

    if (existingUser) {
      //LOGIN
      const access_token = await generateToken({
        payload: {
          userId: existingUser._id,
          phone: existingUser.phone,
          userType: existingUser.userType,
          accountStatus: existingUser.accountStatus,
        },
        signature: process.env.ACCESS_TOKEN_USER!,
        options: { expiresIn: "1y", jwtid },
      });

      const refresh_token = await generateToken({
        payload: { userId: existingUser._id },
        signature: process.env.REFRESH_TOKEN_USER!,
        options: { expiresIn: "1y", jwtid },
      });

      return res.status(200).json({
        message: "Login successfully",
        userType: existingUser.userType,
        access_token,
        refresh_token,
      });
    } else {
      // REGISTRATION

      const access_token = await generateToken({
        payload: {
          phone,
          profilePending: true,
        },
        signature: process.env.ACCESS_TOKEN_USER!,
        options: { expiresIn: "1y", jwtid }, // قصير العمر
      });

      return res.status(200).json({
        message: "OTP verified successfully",
        access_token,
      });
    }
  };
  //************** select-type ******************
  selectType = async (req: Request, res: Response, next: NextFunction) => {
    const { userType } = req.body;
    const phone = req.decoded?.phone;

    const newUser = await this._userModel.create({
      phone: phone!,
      userType: userType,
      accountStatus: AccountStatus.pending_profile, // لسه profile مش كامل
    });

    return res.status(201).json({
      message: "User type selected successfully",
      userId: newUser._id,
    });
  };
}

export default new UserService();
