const User= require('../models/user')
const bcrypt= require('bcrypt')
const jwt = require('jsonwebtoken');
const { validationResult  } = require('express-validator');
const csurf = require('csurf');


exports.getSignup=(req,res,next)=>{
    res.render('signup',{
        path:'/signup',
        csrfToken: req.csrfToken()
    }
    )
}
exports.postSignup= async(req,res,next)=>{
    const {email, password, confirmPassword}= req.body
    const errors= validationResult(req)
    if(!errors.isEmpty()){
        return res.status(422).json({ errors: errors.array() })
    }
        if(!email || !password || !confirmPassword){
        return res.status(400).json({message:"Please fill fields"})
    }
     try {
    // const usersCollection = req.db.collection('users'); // ✅ use 'users' collection

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({ message: "Email already registered." });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      email,
      password: hashedPassword,
    });

    await user.save();
    const payload = {userId:user._id}
    const token = jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:'1h'})
     res.cookie('token', token, { httpOnly: true });
    return res.status(201).redirect('/profile');
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: "Server error." });
  }

    // res.redirect('login')
}
exports.getLogin=(req,res,next)=>{
    res.render('login',{
        path:'/login',
        csrfToken: req.csrfToken()
    }
    )
}
exports.postLogin=async (req,res,next)=>{
  const {email, password}= req.body
  if(!email || !password ){
        return res.status(400).json({message:"Please fill fields"})
    }
  try{
    const user= await User.findOne({email})
    if(!user){
     return res.send('User is not found')
    }
    const isMatch= await bcrypt.compare(password, user.password)
    if(!isMatch){
      return res.send('Wrong password')
    }
    const payload= {userId:user._id}
    const token= jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:'1h'})
    res.cookie('token',token,{httpOnly:true})
    res.redirect('/profile')
}catch(error){
    res.status(500).send({message:'Server Error'})
  }
  
}
exports.getProfile=(req,res,next)=>{
  res.render('profile',{userId:req.user.userId })
}
exports.logout=(req,res,next)=>{
  res.clearCookie('token')
  res.render('login')
}