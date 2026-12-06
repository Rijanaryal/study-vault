const express = require("express");
const session = require("express-session");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const NOTES_FILE = path.join(DATA_DIR, "notes.json");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });
if (!fs.existsSync(NOTES_FILE)) fs.writeFileSync(NOTES_FILE, "[]");

app.set("trust proxy", 1);
app.use(express.json({ limit: "2mb" }));
app.use(session({
  secret: process.env.SESSION_SECRET || "change-this-long-session-secret",
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 7*24*60*60*1000 }
}));
const requireLogin = (req,res,next) => req.session.loggedIn ? next() : res.status(401).json({error:"Please log in"});
const readNotes = () => JSON.parse(fs.readFileSync(NOTES_FILE, "utf8"));
let writeQueue = Promise.resolve();
function saveNotes(notes) {
  writeQueue = writeQueue.then(async () => {
    const temp = NOTES_FILE + ".tmp";
    await fs.promises.writeFile(temp, JSON.stringify(notes, null, 2));
    await fs.promises.rename(temp, NOTES_FILE);
  });
  return writeQueue;
}
const storage = multer.diskStorage({
  destination: (_,__,cb) => cb(null, UPLOAD_DIR),
  filename: (_,file,cb) => cb(null, Date.now() + "-" + file.originalname.replace(/[^a-zA-Z0-9._-]/g,"_"))
});
const upload = multer({storage, limits:{fileSize:20*1024*1024}, fileFilter:(_,f,cb)=>cb(null, f.mimetype==="application/pdf")});

app.post("/api/login",(req,res)=>{
  if (!process.env.APP_PASSWORD) return res.status(500).json({error:"Set APP_PASSWORD in your environment first"});
  if (req.body.password !== process.env.APP_PASSWORD) return res.status(401).json({error:"Incorrect password"});
  req.session.loggedIn = true; res.json({ok:true});
});
app.get("/api/session",(req,res)=>res.json({loggedIn:!!req.session.loggedIn}));
app.post("/api/logout",(req,res)=>req.session.destroy(()=>res.json({ok:true})));
app.get("/api/notes",requireLogin,(_,res)=>res.json(readNotes()));
app.put("/api/notes",requireLogin,async(req,res)=>{
  if (!Array.isArray(req.body)) return res.status(400).json({error:"Invalid notes"});
  const allowed = new Set(["IIT","Maths","Digital Logic","C Programming","Physics"]);
  const notes = req.body.map(n=>({
    id:String(n.id), subject:allowed.has(n.subject)?n.subject:"IIT",
    title:String(n.title||"Untitled").slice(0,160),
    question:String(n.question||""), answer:String(n.answer||""),
    updatedAt:n.updatedAt || new Date().toISOString(),
    attachment:n.attachment || null
  }));
  await saveNotes(notes); res.json({ok:true});
});
app.post("/api/upload",requireLogin,upload.single("pdf"),(req,res)=>{
  if (!req.file) return res.status(400).json({error:"Please choose a PDF file"});
  res.json({name:req.file.filename, originalName:req.file.originalname});
});
app.get("/api/files/:name",requireLogin,(req,res)=>{
  const name=path.basename(req.params.name);
  res.sendFile(path.join(UPLOAD_DIR,name));
});
app.use(express.static(path.join(__dirname,"public")));
app.listen(PORT,()=>console.log(`StudyVault running on http://localhost:${PORT}`));
