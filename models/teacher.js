const mongoose=require('mongoose')

const teacherSchema= new mongoose.Schema({
    first_name: String,
    last_name: String,
    phone_number: Number,
    subject_taught: String,
    years_of_experience: Number,
    school_name: String,
    grade_level_taught: String,
})

module.exports = mongoose.model('Teacher', teacherSchema);