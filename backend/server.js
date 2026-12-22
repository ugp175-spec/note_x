const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt  = require('jsonwebtoken');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config()

const app = express();
app.use(cors());
app.use(express.json());    

mongoose.connect(process.env.MONGO_URI)
.then(()=>
{
    console.log("mongo connected successfully");
}).catch((err)=>
{
    console.log("mongo not connected");
});

const notes_schema = new mongoose.Schema({

    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    title : String,
    content : String,
    theme : String
});

const register_schema = new mongoose.Schema({

    username : {type: String, required: true, unique: true},
    email : {type: String, required: true, unique: true},
    password : {type: String, required: true}

});

const Note = mongoose.model('Note', notes_schema);

const User = mongoose.model('User', register_schema);

const auth = (req,res,next)=>
{
    const authh = req.headers.authorization;

    if(!authh || !authh.startsWith('Bearer '))
    {
        return res.status(401).json({message : "Unauthorized"});
    }

    const token = authh.split(' ')[1];

    try
    {
        const decode = jwt.verify(token,process.env.JWT_SECRET);

        req.userId = decode.userId;

        next();
    }
    catch(err)
    {
        return res.status(401).json({message : "Unauthorized"});
    }
}
   


app.get('/api/health',(req,res)=>
{
    res.status(200).json({message:"Server is running fine"});
});

app.get('/api/notes',auth,async (req,res)=>
{
   const notes = await Note.find({userId : req.userId});
   
    res.json(notes);
});

app.post('/api/notes',auth, async(req,res)=>
{
    
    const newnotes = await Note.create({
        userId : req.userId,
        title : req.body.title,
        content : req.body.content,
        theme : req.body.theme
    });

    res.status(201).json(newnotes);
});

app.put('/api/notes/:id',auth,async(req,res)=>
{
    const update_note = await Note.findOneAndUpdate({ _id: req.params.id, userId: req.userId }, {
        title : req.body.title,
        content : req.body.content,
        theme : req.body.theme
    },{new:true});

    if(!update_note)
    {
        return res.status(404).json({message:"Note not found"});
    }

    res.json(update_note);
});

app.delete('/api/notes/:id',auth,async(req,res)=>
{
    const delete_note = await Note.findOneAndDelete({ _id: req.params.id, userId: req.userId });

    if(!delete_note)
    {
        return res.status(404).json({message:"Note not found"});
    }

    res.json({message:"Note deleted successfully"});
});




app.post('/api/auth/register',async(req,res)=>
{
    try
    {

        const{username,email,password} = req.body;

        const existinguser = await User.findOne({email});
        if(existinguser)
        {
            return res.status(400).json({message: "User already exists"});
        }

        const existingusername = await User.findOne({username});

        if(existingusername)
        {
            return res.status(400).json({message: "Username already exists"});
        }

        const hash = await bcrypt.hash(password,10);

        const newuser = await User.create({
            username,
            email,
            password:hash
        });

        const token = jwt.sign(
            { userId: newuser._id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        )

        res.status(201).json({
            token,
            user :{
                id: newuser._id,
                username: newuser.username,
                email: newuser.email
            }
        });

    }
    catch(err)
    {
        console.error(err);
        res.status(500).json({message: "Internal server error"});
    }

    }
);

app.post('/api/auth/login',async(req,res)=>
{
    try
    {

        const {email,password} = req.body;

        const user = await User.findOne({email});

        if(!user)
        {
            return res.status(400).json({message : "Invalid email or password"});
        }

        const ismatch = await bcrypt.compare(password,user.password);

        if(!ismatch)
        {
            return res.status(400).json({message : "Invalid email or password"});
        }

        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.status(200).json({
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email
            }
        });

    }

    catch(err)
    {
        console.log(err);

        res.status(500).json({message : "Internal server error"});
    }
})

// Serve the built React frontend
const frontendDist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(frontendDist));

// Any non-API route returns React's index.html
app.get(/^(?!\/api).*/, (req, res) =>
{
    res.sendFile(path.join(frontendDist, 'index.html'));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT,()=>
{
    console.log(`Server is running on port ${PORT}`);
});