
import prisma from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken';


export const getPosts = async (req, res) => {
 try{
        const search = typeof req.query.search === "string"
            ? req.query.search.trim() //for removing whitespace from both ends of a string
            : "";
        const category = typeof req.query.category === "string"
            ? req.query.category.trim()
            : "";

        const posts = await prisma.post.findMany({
            where: {
                ...(search && {
                    OR: [
                        { title: { contains: search } },
                        { desc: { contains: search } },
                    ],
                }),
                ...(category && {
                    category: { is: { slug: category } },
                }),

            },
            include : {
                category: true,
            },
            orderBy: { date: "desc" },
        })

        res.json(posts);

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

export const addPost = async (req, res) => {
    try {
        const token = req.cookies.access_token;
        if (!token) return res.status(401).json({ error: "Not authenticated!" });

        const userInfo = jwt.verify(token, process.env.JWT_SECRET);

        const { title, desc, img, categoryId } = req.body;
        
        if (typeof title !== "string" || !title.trim() || typeof desc !== "string" || !desc.trim()) {
            return res.status(400).json({ error: "Title and content are required." });
        }

        const post = await prisma.post.create({
            data: {
                title: title.trim(),
                desc,
                img: typeof img === "string" && img ? img : null,
                uid: userInfo.id,
                ...(categoryId && { categoryId: Number(categoryId) }),
            },
        });
        return res.status(201).json(post);
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
            return res.status(403).json({ error: "Token is not valid." });
        }
        return res.status(500).json({ error: error.message });
    }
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
