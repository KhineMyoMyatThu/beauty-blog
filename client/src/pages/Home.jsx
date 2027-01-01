import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useSearchParams } from 'react-router-dom';

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [searchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('/api/posts', {
          params: {
            ...(category && { category }),
            ...(search && { search }),
          },
        });
        setPosts(res.data);
      } catch (error) {
        console.error(error);
      }
    };

    fetchData();
  }, [category, search]);

  return (
    <div className="home p-4"> 
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {posts.map((post) => (
          /* 2. Map only returns the individual post card items */
          <div className="post flex flex-col h-full p-4 " key={post.id}>
            <div className="img w-full h-48 overflow-hidden rounded-md mb-4">
              {/* Note: changed w-100 h-100 to Tailwind classes w-full h-full */}
              <img src={post.img} className="w-full h-full object-cover" alt={post.title} />
            </div>
            <div className="content flex flex-col flex-grow justify-between">
              <div>
                <Link className="link hover:underline" to={`/post/${post.id}`}>
                  <h1 className="font-bold font-title text-lg mb-2">{post.title}</h1>
                </Link>
                <p className="font-title font-light text-gray-600 text-sm mb-4">{post.desc}</p>
              </div>
              <Link to={`/post/${post.id}`}>
                <button className="bg-pink-500 text-white px-4 py-2 rounded-md hover:bg-pink-600 transition-colors w-full sm:w-auto">
                  Read More
                </button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Home;
