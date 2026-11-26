import express, { Router } from "express";
import multer from "multer";
const router: Router = express.Router();


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads'); // vị trí lưu trữ
  },
  filename: function (req, file, cb) {
    console.log('<<=== 🚀 file ===>>',file);
    cb(null, file.originalname); // tên file lưu trữ
  },
});

const upload = multer({ storage: storage });

// POST /api/v1/upload - upload route
//upload.single('avatar') --> upload 1 lần 1 file với tên field là 'avatar'
router.post("/", upload.single('avatar'), (req, res) => {

     console.log(req.file, req.body);

  // Handle file upload logic here
  res.status(200).json({ message: "File uploaded successfully" });
});


export default router;