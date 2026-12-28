const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt  = require('jsonwebtoken');
const mongoose = require('mongoose');
require('dotenv').config()

const app = express();
app.use(cors());
app.use(express.json());    

let isConnected = false;

const connectDB = async () =>
{
    if (isConnected && mongoose.connection.readyState === 1)
    {
        return;
    }
    try
    {
        const db = await mongoose.connect(process.env.MONGO_URI);
        isConnected = db.connections[0].readyState === 1;
        console.log("mongo connected successfully");
    }
    catch (err)
    {
        console.error("mongo not connected", err);
        throw err;
    }
};

app.use(async (req, res, next) =>
{
    try
    {
        await connectDB();
        next();
    }
    catch (err)
    {
        res.status(500).json({ message : "Database connection failed" });
    }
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
    password : {type: String, required: true},
    monthlyBudget : {type: Number, default: 0}

});

const expense_schema = new mongoose.Schema({
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : 'User',
        required : true
    },
    title : { type : String, required : true },
    amount : { type : Number, required : true },
    type : { type : String, enum : ['expense', 'income'], default : 'expense' },
    category : { type : String, default : 'Other' },
    date : { type : Date, required : true },
    note : { type : String, default : '' }
}, { timestamps : true });

const Expense = mongoose.model('Expense', expense_schema);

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

app.get('/api/expenses', auth, async (req, res) =>
{
    try
    {
        const { month, year, category, type } = req.query;
        const filter = { userId : req.userId };

        if (category && category !== 'All')
        {
            filter.category = category;
        }
        if (type && type !== 'All')
        {
            filter.type = type;
        }
        if (year)
        {
            const y = Number(year);
            if (month)
            {
                const m = Number(month) - 1;
                filter.date = {
                    $gte : new Date(y, m, 1),
                    $lt : new Date(y, m + 1, 1)
                };
            }
            else
            {
                filter.date = {
                    $gte : new Date(y, 0, 1),
                    $lt : new Date(y + 1, 0, 1)
                };
            }
        }

        const expenses = await Expense.find(filter).sort({ date : -1, createdAt : -1 });
        res.json(expenses);
    }
    catch (err)
    {
        console.error(err);
        res.status(500).json({ message : "Failed to fetch expenses" });
    }
});

app.get('/api/expenses/summary', auth, async (req, res) =>
{
    try
    {
        const year = Number(req.query.year) || new Date().getFullYear();
        const start = new Date(year, 0, 1);
        const end = new Date(year + 1, 0, 1);

        const entries = await Expense.find({
            userId : req.userId,
            date : { $gte : start, $lt : end }
        });

        const monthly = Array.from({ length : 12 }, (_, i) => ({
            month : i + 1,
            expense : 0,
            income : 0
        }));
        const byCategory = {};
        let totalExpense = 0;
        let totalIncome = 0;

        for (const item of entries)
        {
            const mIdx = new Date(item.date).getMonth();
            if (item.type === 'income')
            {
                monthly[mIdx].income += item.amount;
                totalIncome += item.amount;
            }
            else
            {
                monthly[mIdx].expense += item.amount;
                totalExpense += item.amount;
                byCategory[item.category] = (byCategory[item.category] || 0) + item.amount;
            }
        }

        res.json({
            year,
            totalExpense,
            totalIncome,
            balance : totalIncome - totalExpense,
            monthly,
            byCategory
        });
    }
    catch (err)
    {
        console.error(err);
        res.status(500).json({ message : "Failed to compute summary" });
    }
});

app.post('/api/expenses', auth, async (req, res) =>
{
    try
    {
        const { title, amount, type, category, date, note } = req.body;
        const created = await Expense.create({
            userId : req.userId,
            title,
            amount : Number(amount),
            type : type || 'expense',
            category : category || 'Other',
            date : new Date(date),
            note : note || ''
        });
        res.status(201).json(created);
    }
    catch (err)
    {
        console.error(err);
        res.status(400).json({ message : "Invalid expense data" });
    }
});

app.put('/api/expenses/:id', auth, async (req, res) =>
{
    try
    {
        const { title, amount, type, category, date, note } = req.body;
        const updated = await Expense.findOneAndUpdate(
            { _id : req.params.id, userId : req.userId },
            {
                title,
                amount : Number(amount),
                type : type || 'expense',
                category : category || 'Other',
                date : new Date(date),
                note : note || ''
            },
            { new : true }
        );

        if (!updated)
        {
            return res.status(404).json({ message : "Expense not found" });
        }
        res.json(updated);
    }
    catch (err)
    {
        console.error(err);
        res.status(400).json({ message : "Failed to update expense" });
    }
});

app.delete('/api/expenses/:id', auth, async (req, res) =>
{
    try
    {
        const deleted = await Expense.findOneAndDelete({
            _id : req.params.id,
            userId : req.userId
        });

        if (!deleted)
        {
            return res.status(404).json({ message : "Expense not found" });
        }
        res.json({ message : "Expense deleted successfully" });
    }
    catch (err)
    {
        console.error(err);
        res.status(500).json({ message : "Failed to delete expense" });
    }
});

app.get('/api/user/budget', auth, async (req, res) =>
{
    try
    {
        const user = await User.findById(req.userId).select('monthlyBudget');
        if (!user)
        {
            return res.status(404).json({ message : "User not found" });
        }
        res.json({ monthlyBudget : user.monthlyBudget || 0 });
    }
    catch (err)
    {
        console.error(err);
        res.status(500).json({ message : "Failed to fetch budget" });
    }
});

app.put('/api/user/budget', auth, async (req, res) =>
{
    try
    {
        const amount = Math.max(0, Number(req.body.monthlyBudget) || 0);
        const user = await User.findByIdAndUpdate(
            req.userId,
            { monthlyBudget : amount },
            { new : true }
        ).select('monthlyBudget');

        if (!user)
        {
            return res.status(404).json({ message : "User not found" });
        }
        res.json({ monthlyBudget : user.monthlyBudget });
    }
    catch (err)
    {
        console.error(err);
        res.status(500).json({ message : "Failed to update budget" });
    }
});

if (process.env.NODE_ENV !== 'production')
{
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () =>
    {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;