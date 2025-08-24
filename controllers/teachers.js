const express = require('express');
const Teacher = require('../models/teacher');

exports.getTeachers = async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const search = req.query.q?.toLowerCase() || '';

    const query = search
        ? {
              $or: [
                  { first_name: { $regex: search, $options: 'i' } },
                  { last_name: { $regex: search, $options: 'i' } },
                  { subject_taught: { $regex: search, $options: 'i' } },
              ],
          }
        : {};

    try {
        const totalItems = await Teacher.countDocuments(query);

        const teachers = await Teacher.find(query)
            .skip((page - 1) * limit)
            .limit(limit)

        res.render('teachers', {
            teachersList: teachers,
            page,
            prevPage: page - 1,
            nextPage: page + 1,
            totalItems,
            totalPages: Math.ceil(totalItems / limit),
            search, // send back the query string
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// exports.postTeacher=(req,res,next)=>{
    
// }