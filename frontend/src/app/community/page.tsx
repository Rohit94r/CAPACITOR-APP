'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { communityAPI, authAPI } from '@/lib/api';
import { supabase } from '@/lib/supabaseClient';

interface CommunityPost {
  _id: string;
  title: string;
  content: string;
  postType: 'discussion' | 'lost' | 'sell' | 'project';
  author: { name: string; email: string };
  likes: string[];
  comments: any[];
  college: string;
  createdAt: string;
  image_url?: string;
  is_pinned?: boolean;
}

interface Skill {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  endorsements: number;
}

export default function CommunityPage() {
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState({
    content: '',
    postType: 'discussion' as 'discussion' | 'lost' | 'sell' | 'project',
    imageFile: null as File | null,
  });
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [filter, setFilter] = useState<'all' | 'discussion' | 'lost' | 'sell' | 'project'>('all');
  const [userLikes, setUserLikes] = useState<{ [key: string]: boolean }>({});
  const [isVerified, setIsVerified] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(true);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillsInput, setSkillsInput] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');

  const checkVerificationStatus = useCallback(async () => {
    try {
      const response = await authAPI.getProfile();
      if (response.data?.user?.isVerified) {
        setIsVerified(true);
        const rawSkills = response.data.user.skills || [];
        const parsedSkills: Skill[] = rawSkills.map((s: any) => {
          if (typeof s === 'string') {
            const [name, level] = s.split('|');
            return { name: name?.trim() || '', level: (level?.trim() || 'Intermediate') as any, endorsements: 0 };
          }
          return { name: s.name || '', level: s.level || 'Intermediate', endorsements: s.endorsements || 0 };
        });
        setSkills(parsedSkills);
      }
    } catch (error) {
      console.error('Verification check failed:', error);
    } finally {
      setCheckingVerification(false);
    }
  }, []);

  const fetchPosts = useCallback(async () => {
    try {
      const response = await communityAPI.getPosts();
      const { data: { session } } = await supabase.auth.getSession();
      
      const transformedPosts = response.data.data.map((post: any) => ({
        _id: post.id,
        title: post.content.substring(0, 30) + '...',
        content: post.content,
        postType: post.content.startsWith('🚀 Project Friday:') ? 'project' : post.type,
        image_url: post.image_url,
        is_pinned: post.is_pinned || false,
        author: { name: post.profiles?.name || 'Unknown', email: 'dummy@example.com' },
        likes: [],
        comments: [],
        college: 'Atharva College of Engineering',
        createdAt: post.created_at,
      }));
      
      transformedPosts.sort((a: any, b: any) => {
        if (a.is_pinned && !b.is_pinned) return -1;
        if (!a.is_pinned && b.is_pinned) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      
      setPosts(transformedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkVerificationStatus();
    fetchPosts();
  }, [checkVerificationStatus, fetchPosts]);

  const handleLike = useCallback(async (postId: string) => {
    if (!isVerified) return;
    
    const isLiked = userLikes[postId];
    setUserLikes(prev => ({ ...prev, [postId]: !isLiked }));
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ postId, action: 'like' })
      });
    } catch (error) {
      setUserLikes(prev => ({ ...prev, [postId]: isLiked }));
    }
  }, [isVerified, userLikes]);

  const handleSubmitPost = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.content.trim()) return;
    
    setPostSubmitting(true);
    
    try {
      let imageUrl = '';
      if (newPost.imageFile) {
        const formData = new FormData();
        formData.append('file', newPost.imageFile);
        formData.append('bucket', 'service-images');
        
        const uploadRes = await fetch('/api/admin/upload-image', { method: 'POST', body: formData });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          imageUrl = uploadData.url;
        }
      }

      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch('/api/community/create-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({
          content: newPost.postType === 'project' ? `🚀 Project Friday: ${newPost.content}` : newPost.content,
          type: newPost.postType === 'project' ? 'discussion' : newPost.postType,
          image_url: imageUrl
        })
      });

      if (response.ok) {
        setNewPost({ content: '', postType: 'discussion', imageFile: null });
        setShowCreatePost(false);
        fetchPosts();
      }
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setPostSubmitting(false);
    }
  }, [newPost, fetchPosts]);

  const filteredPosts = useMemo(() => {
    return posts.filter(p => filter === 'all' || p.postType === filter);
  }, [posts, filter]);

  const handleAddSkill = useCallback(async () => {
    if (!skillsInput.trim()) return;
    const newSkills = [...skills, { name: skillsInput.trim(), level: selectedLevel, endorsements: 0 }];
    setSkills(newSkills);
    setSkillsInput('');
  }, [skills, skillsInput, selectedLevel]);

  if (checkingVerification) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900">Campus Community</h1>
            <p className="mt-2 text-gray-600">Connect with students and share ideas.</p>
          </div>

          {!isVerified && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <p className="text-yellow-800">Verify your account to create posts and interact with the community.</p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div className="flex gap-2">
                  {(['all', 'discussion', 'lost', 'sell', 'project'] as const).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setFilter(tab)}
                      className={`px-3 py-2 rounded-lg text-sm font-medium ${
                        filter === tab ? 'bg-primary-600 text-white' : 'bg-white text-gray-700 hover:bg-gray-100'
                      }`}
                    >
                      {tab === 'all' ? 'All' : tab === 'project' ? '🚀 Projects' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setShowCreatePost(true)}
                  disabled={!isVerified}
                  className={`px-4 py-2 rounded-lg text-sm font-medium ${
                    isVerified ? 'bg-primary-600 text-white hover:bg-primary-700' : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Create Post
                </button>
              </div>

              {showCreatePost && isVerified && (
                <div className="bg-white rounded-lg p-4 mb-6 border">
                  <form onSubmit={handleSubmitPost} className="space-y-3">
                    <select
                      value={newPost.postType}
                      onChange={(e) => setNewPost({ ...newPost, postType: e.target.value as any })}
                      className="border rounded-lg px-3 py-2"
                    >
                      <option value="discussion">Discussion</option>
                      <option value="lost">Lost & Found</option>
                      <option value="sell">Buy & Sell</option>
                      <option value="project">🚀 Project</option>
                    </select>
                    <textarea
                      placeholder="What's on your mind?"
                      value={newPost.content}
                      onChange={(e) => setNewPost({ ...newPost, content: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2 h-24"
                      required
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setNewPost({ ...newPost, imageFile: e.target.files?.[0] || null })}
                      className="w-full text-sm"
                    />
                    <div className="flex gap-2">
                      <button type="submit" disabled={postSubmitting} className="px-4 py-2 bg-primary-600 text-white rounded-lg disabled:opacity-50">
                        {postSubmitting ? 'Posting...' : 'Post'}
                      </button>
                      <button type="button" onClick={() => setShowCreatePost(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg">
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              )}

              <div className="space-y-4">
                {loading ? (
                  <div className="bg-white rounded-lg p-4 border">
                    <div className="animate-pulse space-y-2">
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-20 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                ) : filteredPosts.length === 0 ? (
                  <div className="bg-white rounded-lg p-6 border text-center text-gray-600">
                    No posts yet. Be the first to start a discussion!
                  </div>
                ) : (
                  filteredPosts.map((post) => (
                    <div key={post._id} className="bg-white rounded-lg p-4 border">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          post.postType === 'discussion' ? 'bg-blue-100 text-blue-700' :
                          post.postType === 'lost' ? 'bg-yellow-100 text-yellow-700' :
                          post.postType === 'sell' ? 'bg-green-100 text-green-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {post.postType === 'project' ? '🚀 Project' : post.postType}
                        </span>
                        {post.is_pinned && <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded text-xs font-medium">📌 Pinned</span>}
                      </div>
                      <p className="text-gray-700 mb-2">{post.content}</p>
                      {post.image_url && <img src={post.image_url} alt="Post" className="rounded-lg max-h-64 object-cover mb-2" />}
                      <div className="text-sm text-gray-500 mb-3">
                        {post.author.name} · {new Date(post.createdAt).toLocaleDateString()}
                      </div>
                      <button
                        onClick={() => handleLike(post._id)}
                        disabled={!isVerified}
                        className={`px-3 py-1 rounded text-sm ${
                          userLikes[post._id] ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                        } ${!isVerified ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-80'}`}
                      >
                        {userLikes[post._id] ? '❤️' : '🤍'} {post.likes.length}
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <aside>
              <div className="bg-white rounded-lg p-4 border">
                <h3 className="font-semibold text-gray-900 mb-3">Skills</h3>
                <div className="space-y-2 mb-3">
                  <input
                    type="text"
                    placeholder="Add skill"
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    disabled={!isVerified}
                    className="w-full border rounded px-3 py-2 text-sm disabled:bg-gray-100"
                  />
                  <select
                    value={selectedLevel}
                    onChange={(e) => setSelectedLevel(e.target.value as any)}
                    disabled={!isVerified}
                    className="w-full border rounded px-3 py-2 text-sm disabled:bg-gray-100"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                  <button
                    onClick={handleAddSkill}
                    disabled={!isVerified || !skillsInput.trim()}
                    className="w-full bg-primary-600 text-white py-2 rounded text-sm disabled:bg-gray-300"
                  >
                    Add Skill
                  </button>
                </div>
                <div className="space-y-2">
                  {skills.map((skill) => (
                    <div key={skill.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div>
                        <div className="font-medium text-sm">{skill.name}</div>
                        <div className="text-xs text-gray-500">{skill.level}</div>
                      </div>
                      <button
                        onClick={() => setSkills(skills.filter(s => s.name !== skill.name))}
                        disabled={!isVerified}
                        className="text-red-600 text-xs hover:text-red-800 disabled:text-gray-400"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}