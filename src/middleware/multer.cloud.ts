import { Request } from "express";
import multer, { diskStorage, FileFilterCallback } from "multer";
import AppError from "../utils/classError";
import os from 'node:os';
import { v4 as uuidv4 } from 'uuid';
export const allowExtentions = {
    image: ["image/png", "image/jpeg", "image/jpg", "image/webp",'image/avif','image/heic','image/heif','image/'],
    video: ["video/mp4"]
}
export enum StorageEnum {
    disk = 'disk',
    cloud = 'cloud'
}
export const multerCloud = ({
    fileTypes = allowExtentions.image,
    storageType = StorageEnum.cloud,
    maxSize = 5
}:
    {
        fileTypes?: string[],
        storageType?: StorageEnum,
        maxSize?: number
    }
) => {
    const storage = storageType === StorageEnum.cloud ? multer.memoryStorage() : diskStorage({
        destination: os.tmpdir(),
        filename(req: Request, file: Express.Multer.File, cb) {

            cb(null, `${uuidv4}_${file.originalname}`)
        }
    })


    function fileFilter(req: Request, file: Express.Multer.File, cb: FileFilterCallback) {

        if (fileTypes.includes(file.mimetype)) {
            cb(null, true)

        } else {
            return cb(new AppError('Invalid type', 400))

        }


    }
    const upload = multer({ storage, limits:{ fileSize: 1024 * 1024 * maxSize }, fileFilter})
return upload
}