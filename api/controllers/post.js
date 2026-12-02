
import prisma from "../config/db.js";
import bcrypt from "bcryptjs";

export const getPosts = async (req, res) => {
 try{
        const getPosts = await prisma.post.findMany({
            include : {
                category: true,
            }
        })

        res.json(getPosts);

    }catch(error){
        res.status(500).json({ error: error.message });
    }
}

export const getPost = (req, res) => {
    res.json('from controller');
}

export const addPost = (req, res) => {
    res.json('from controller');
}

export const deletePost = (req, res) => {
    res.json('from controller');
}

export const updatePost = (req, res) => {
    res.json('from controller');
}