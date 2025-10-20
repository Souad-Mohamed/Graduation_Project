"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.multerCloud = exports.StorageEnum = exports.allowExtentions = void 0;
const multer_1 = __importStar(require("multer"));
const classError_1 = __importDefault(require("../utils/classError"));
const node_os_1 = __importDefault(require("node:os"));
const uuid_1 = require("uuid");
exports.allowExtentions = {
    image: ["image/png", "image/jpeg", "image/jpg", "image/webp", 'image/avif', 'image/heic', 'image/heif', 'image/'],
    video: ["video/mp4"]
};
var StorageEnum;
(function (StorageEnum) {
    StorageEnum["disk"] = "disk";
    StorageEnum["cloud"] = "cloud";
})(StorageEnum || (exports.StorageEnum = StorageEnum = {}));
const multerCloud = ({ fileTypes = exports.allowExtentions.image, storageType = StorageEnum.cloud, maxSize = 5 }) => {
    const storage = storageType === StorageEnum.cloud ? multer_1.default.memoryStorage() : (0, multer_1.diskStorage)({
        destination: node_os_1.default.tmpdir(),
        filename(req, file, cb) {
            cb(null, `${uuid_1.v4}_${file.originalname}`);
        }
    });
    function fileFilter(req, file, cb) {
        if (fileTypes.includes(file.mimetype)) {
            cb(null, true);
        }
        else {
            return cb(new classError_1.default('Invalid type', 400));
        }
    }
    const upload = (0, multer_1.default)({ storage, limits: { fileSize: 1024 * 1024 * maxSize }, fileFilter });
    return upload;
};
exports.multerCloud = multerCloud;
