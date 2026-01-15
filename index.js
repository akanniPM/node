const express = require('express');
const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

const userDetail = [];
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

app.get('/', (req, res) => {
  res.send('Hello, World!');
});


app.get('/home', (req, res) => {
    res.render('index', { message: 'Welcome to the Home Page!', user },);
})

app.get('/signup', (req, res) => {
    res.render('signup');
    
        
})
app.post('/signup', (req, res) => {
        // req.body
        
        
        userDetail.push(req.body);
        console.log( userDetail);
        res.redirect('/login');
    });
    app.get('/login',(req,res)=>{
        res.render('login');
        
        

    })
    app.post('/login',(req,res)=>{
        const { email, password } = req.body;
        userDetail.find(user => {
            if(user.email===email && user.password===password){
                //  res.send('Login Successful');
                res.redirect('/home');
            }else{
                return res.send('Invalid Credentials');
            }
        })
        console.log(`${email}, ${password} is the way` );
        
    })




const PORT = process.env.PORT || 8004;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});