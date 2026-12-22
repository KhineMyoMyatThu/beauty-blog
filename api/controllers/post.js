
import prisma from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';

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

export const getPost = async (req, res) => {
    try{
        const postId = parseInt(req.params.id);
       
        if(!Number.isInteger(postId) || postId <= 0){
            return res.status(400).json({ error: "Invalid post ID" });
        }
        const post = await prisma.post.findUnique({
          where: {
            id: postId,

          },
          include: {
            category: true,
            user: {
              select: {
                id: true,
                username: true,
                img: true,
              },
            },
          },
        });

        if (!post) {
          return res.status(404).json({ error: "Post not found" });
        }

        return res.json(post);

    }catch(error){
        res.status(500).json({ error: error.message });
    }
}

export const addPost = (req, res) => {
    res.json('from controller');
}

export const deletePost = async (req, res) => {
    try{

    const token = req.cookies.access_token;
    if(!token) return res.status(401).json("Not authenticated!");

    const userInfo = jwt.verify(token, process.env.JWT_SECRET);

    const postId = parseInt(req.params.id);
    if (!Number.isInteger(postId) || postId <= 0) {
        return res.status(400).json({ error: "Invalid post ID" });
    }
       
    const result = await prisma.post.deleteMany({
        where: {
            id: postId,
            uid: userInfo.id,
        },
    });
    
    if (result.count === 0) {
        return res.status(404).json({ error: "Post not found" });
    }
    return res.json({ message: "Post deleted" });

    }catch(error){
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(403).json("Token is not valid");
        }
        res.status(500).json({ error: error.message });
    }
   
}

export const updatePost = (req, res) => {
    res.json('from controller');
}
