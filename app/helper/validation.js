const Joi = require('joi');

const registerSchema = Joi.object({
    name: Joi.string().min(3).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

const categorySchema = Joi.object({
    name: Joi.string().min(3).max(50).required()
});

const productSchema = Joi.object({
    title: Joi.string().min(3).max(100).required(),
    description: Joi.string().min(10).required(),
    category: Joi.string().required() 
});

module.exports = {
    registerSchema,
    loginSchema,
    categorySchema,
    productSchema
};