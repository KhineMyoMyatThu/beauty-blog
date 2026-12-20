import React, { useContext, useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import Menu from './Menu';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import moment from 'moment';
import { AuthContext } from '../context/authContext';
import { useNavigate } from 'react-router-dom';

const Single = () => {

  const [post, setPost] = useState({});
  const [isPostMenuOpen, setIsPostMenuOpen] = useState(false);
  const postMenuRef = useRef(null);

  const location = useLocation() //it show locatin of category (post + number)

  //but we need only number eg localhost:3000/posts/1 => we need only 1
  const postId = location.pathname.split("/")[2]; //[2]because index 1 is 0
  const navigate = useNavigate();


  const {currentUser} = useContext(AuthContext);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!postMenuRef.current?.contains(event.target)) {
        setIsPostMenuOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsPostMenuOpen(false);
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try{
        const res = await axios.get(`/api/posts/${postId}`);
        setPost(res.data);
      }catch(error){
        console.error("Failed to fetch post data:", error);
      }
    };

    fetchData();
  }, [postId]);

   const handleDelete = async (postId) => {
    try{
      const res = await axios.delete(`/api/posts/${postId}`);
      navigate("/"); 
    }catch (error) {
      console.error("Failed to delete post:", error);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-start gap-8">
        <div className="flex-1">
          <img src={post?.img} alt="Beauty" className="w-full h-[360px] object-cover bg-gray-200" />

          <div className="mt-6 flex items-center gap-3">
            <img src={post?.user?.img || post?.img} alt="Profile" className="h-12 w-12 rounded-full object-cover" />
            <div>
              <p className="text-lg font-medium text-gray-800">{post?.user?.username}</p>
              <p className="text-sm text-gray-500">Posted {moment(post?.date).fromNow()}</p>
            </div>
            {currentUser?.username && currentUser.username === post?.user?.username && (
              <div className="relative ml-auto" ref={postMenuRef}>
                <button
                  type="button"
                  aria-label="Post options"
                  aria-haspopup="menu"
                  aria-expanded={isPostMenuOpen}
                  onClick={() => setIsPostMenuOpen((open) => !open)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-gray-600 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  <MoreHorizontal className="h-5 w-5" />
                </button>
                {isPostMenuOpen && (
                  <div role="menu" className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => setIsPostMenuOpen(false)}
                      className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
                    >
                      Edit post
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {setIsPostMenuOpen(false), handleDelete(postId)}

                      }
                      className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      Delete post
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
          <div className="mt-6">
            <h2 className="text-xl font-bold text-gray-800">{post?.title}</h2>
            <p className="text-gray-600 mt-2">
              {post?.desc}
            </p>
          </div>
        </div>

       <Menu/>
       
      </div>
    </div>
  );
};

export default Single;
