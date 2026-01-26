const express = require('express');
const app = express();
const mongoose = require('mongoose')

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

const userDetail = [];
let curUser=''
const user = [{
    name: 'Ken',
    age: 25,
    city: 'New York'

}, {
    name: 'Alice',
    age: 30,
    city: 'Los Angeles'

}, {
    name: 'Bob',
    age: 22,
    city: 'Chicago' 
}];


const userSchema = new mongoose.Schema({
    username: {type: String, trim: true},
    email: {type: String, required: true, unique: true, trim: true},
    password: {type: String, required: true}
});
const todoSchema= new mongoose.Schema({
    title: {type: String, required: true, trim: true},
    description: {type: String, required: true, trim: true},
    completed: {type: Boolean, default: false}
})
  
  const User = mongoose.model('user_collection', userSchema);
  const todo = mongoose.model('todo_collections', todoSchema);

app.get('/', (req, res) => {
  res.send('Hello, World!');
});


app.get('/home', (req, res) => {
    res.render('index', { message: 'Welcome to the Home Page!', user },);
})

app.get('/signup', (req, res) => {
    res.render('signup');
    
        
})
app.post('/signup', async(req, res) => {
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
        return res.send('User already exists');
    }

    try {
        const newUser = await User.create(req.body);
        console.log(newUser);
        if (newUser) {
            res.redirect('/login');
        }
        return res.send('Error occurred');
    } catch (error) {
        console.log(error);
    }
})
    app.get('/login',(req,res)=>{
        res.render('login');
        
        

    })
    app.post('/login', async(req, res) => {
    const loggedUser = await User.findOne({ email: req.body.email });
    // const { email, password } = req.body;
    // const user = userDetail.find(user => user.email === email && user.password === password);
    if (loggedUser) {
        res.redirect('/home');
        curUser = user.email;
        console.log(`this is ${curUser}`);
    } else {
        return res.send('Invalid Credentials');
    }
})

    app.get('/home',(req,res)=>{

        if (!curUser) {
            res.redirect('/login')
            console.log(curUser);
            
        }else{
            res.render('index',{curUser});
        }

        
    })
    app.post('/todo', async (req, res) => {
        const { title, description } = req.body;
        const newtodo = await todo.create({ title, description });
        console.log(newtodo);
        

        res.redirect('/todo');
    });
    app.get('/todo',  async(req, res) => {
       const todoArr = await todo.find({});
        res.render('todo', {todoArr});
    })

    // POST route to toggle todo completion status
    app.post('/todo/toggle/:id', async (req, res) => {
        try {
            const todoId = req.params.id;
            const currentTodo = await todo.findById(todoId)
            console.log(todoId, 'current todo');
            
            
            if (!currentTodo) {
                return res.json({ success: false, error: 'Todo not found' });
            }
            
            // Toggle the completed value (true becomes false, false becomes true)
            const result = await todo.findByIdAndUpdate(
                todoId, 
                { completed: !currentTodo.completed }, 
                { new: true }
            );
            
            console.log('Todo updated:', result);
            res.json({ success: true, completed: result.completed, id: result._id });
        } catch (error) {
            console.error("Error updating todo:", error);
            res.json({ success: false, error: error.message });
        }
    })



    const URI= 'mongodb+srv://habibi:Adejumo1234@cluster0.1db58ul.mongodb.net/MyFirstdb?appName=Cluster0'

    const connect = async()=>{
        try{
            const connection = await mongoose.connect(URI)
            if (connection) {
                 console.log('database connection result');
            }
           
            
        }catch(error){
            console.log(error);
            
        }
    }
    
    const PORT = process.env.PORT || 8004;

    // Wait for database connection, then start server
    connect().then(() => {
        app.listen(PORT, () => {
          console.log(`Server is running on port ${PORT}`);
        });
    });