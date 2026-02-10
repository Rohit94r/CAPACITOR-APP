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
    title: '',
    content: '',
    postType: 'discussion' as 'discussion' | 'lost' | 'sell' | 'project',
    imageFile: null as File | null,
  });
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [postSubmitting, setPostSubmitting] = useState(false);
  const [newComments, setNewComments] = useState<{ [key: string]: string }>({});
  const [filter, setFilter] = useState<'all' | 'discussion' | 'lost' | 'sell' | 'project'>('all');
  const [userLikes, setUserLikes] = useState<{ [key: string]: boolean }>({});
  const [isVerified, setIsVerified] = useState(false);
  const [checkingVerification, setCheckingVerification] = useState(true);
  const [verificationForm, setVerificationForm] = useState({ name: '', collegeId: '', collegeEmail: '', otp: '' });
  const [verificationError, setVerificationError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);

  const [skills, setSkills] = useState<Skill[]>([]);
  const [skillsInput, setSkillsInput] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>('Intermediate');

  const checkVerificationStatus = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const user = session?.user;
      console.log('Checking verification for user:', user?.id);
      
      if (!user) {
        console.log('No user found');
        setIsVerified(false);
        setCheckingVerification(false);
        return;
      }

      // Call API to check verification
      const response = await fetch('/api/auth/check-verification', {
        headers: { 'Authorization': `Bearer ${session?.access_token}` }
      });
      
      const result = await response.json();
      console.log('Verification result:', result);

      if (result.isVerified === true) {
        console.log('User IS VERIFIED - showing community');
        setIsVerified(true);
        setSkills(result.skills || []);
      } else {
        console.log('User NOT verified - showing form');
        setIsVerified(false);
      }
    } catch (error) {
      console.error('Verification check failed:', error);
      setIsVerified(false);
    } finally {
      setCheckingVerification(false);
    }
  }, []);

  const fetchPosts = useCallback(async () => {
    if (!isVerified) {
      setPosts([]);
      setLoading(false);
      return;
    }
    
    try {
      const response = await communityAPI.getPosts();
      const { data: { session } } = await supabase.auth.getSession();
      
      const transformedPosts = await Promise.all(response.data.data.map(async (post: any) => {
        // Fetch likes and comments for each post
        const detailRes = await fetch(`/api/community?postId=${post.id}`, {
          headers: { 'Authorization': `Bearer ${session?.access_token}` }
        });
        const details = detailRes.ok ? await detailRes.json() : { likes: 0, userLiked: false, comments: [] };
        
        // Update userLikes state
        setUserLikes(prev => ({ ...prev, [post.id]: details.userLiked }));
        
        return {
          _id: post.id,
          title: post.content.substring(0, 30) + '...',
          content: post.content,
          postType: post.content.startsWith('🚀 Project Friday:') ? 'project' : post.type,
          image_url: post.image_url,
          author: { name: post.profiles?.name || 'Unknown', email: 'dummy@example.com' },
          likes: Array(details.likes || 0).fill('user'),
          comments: (details.comments || []).map((c: any) => ({
            user: { name: c.user_name || 'Anonymous' },
            text: c.comment,
            createdAt: c.created_at,
          })),
          college: 'Atharva College of Engineering',
          createdAt: post.created_at,
        };
      }));
      
      transformedPosts.sort((a: any, b: any) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      
      setPosts(transformedPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  }, [isVerified]);

  useEffect(() => {
    checkVerificationStatus();
  }, [checkVerificationStatus]);

  useEffect(() => {
    if (isVerified) {
      fetchPosts();
    }
  }, [isVerified, fetchPosts]);

  const handleLike = useCallback(async (postId: string) => {
    if (!isVerified) return;
    
    const isLiked = userLikes[postId];
    setUserLikes(prev => ({ ...prev, [postId]: !isLiked }));
    setPosts(prev => prev.map(post => {
      if (post._id === postId) {
        const newLikes = isLiked ? post.likes.slice(0, -1) : [...post.likes, 'user'];
        return { ...post, likes: newLikes };
      }
      return post;
    }));
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ postId, action: 'like' })
      });
      
      if (!response.ok) {
        // Revert on failure
        setUserLikes(prev => ({ ...prev, [postId]: isLiked }));
        setPosts(prev => prev.map(post => {
          if (post._id === postId) {
            const revertLikes = isLiked ? [...post.likes, 'user'] : post.likes.slice(0, -1);
            return { ...post, likes: revertLikes };
          }
          return post;
        }));
      } else {
        // Refresh actual count from server
        const detailRes = await fetch(`/api/community?postId=${postId}`, {
          headers: { 'Authorization': `Bearer ${session?.access_token}` }
        });
        if (detailRes.ok) {
          const details = await detailRes.json();
          setUserLikes(prev => ({ ...prev, [postId]: details.userLiked }));
          setPosts(prev => prev.map(post => 
            post._id === postId ? {
              ...post,
              likes: Array(details.likes || 0).fill('user')
            } : post
          ));
        }
      }
    } catch (error) {
      // Revert on error
      setUserLikes(prev => ({ ...prev, [postId]: isLiked }));
      setPosts(prev => prev.map(post => {
        if (post._id === postId) {
          const revertLikes = isLiked ? [...post.likes, 'user'] : post.likes.slice(0, -1);
          return { ...post, likes: revertLikes };
        }
        return post;
      }));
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
          title: newPost.title,
          content: newPost.postType === 'project' ? `🚀 Project Friday: ${newPost.content}` : newPost.content,
          type: newPost.postType === 'project' ? 'discussion' : newPost.postType,
          image_url: imageUrl
        })
      });

      if (response.ok) {
        setNewPost({ title: '', content: '', postType: 'discussion', imageFile: null });
        setShowCreatePost(false);
        fetchPosts();
      }
    } catch (error) {
      console.error('Error creating post:', error);
    } finally {
      setPostSubmitting(false);
    }
  }, [newPost, fetchPosts]);



  const handleAddSkill = useCallback(async () => {
    if (!skillsInput.trim()) return;
    const newSkills = [...skills, { name: skillsInput.trim(), level: selectedLevel, endorsements: 0 }];
    setSkills(newSkills);
    setSkillsInput('');
  }, [skills, skillsInput, selectedLevel]);

  const filteredPosts = useMemo(() => {
    return posts.filter(p => filter === 'all' || p.postType === filter);
  }, [posts, filter]);

  const handleAddComment = useCallback(async (postId: string) => {
    const commentText = newComments[postId]?.trim();
    if (!commentText || !isVerified) return;

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch('/api/community', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token}` },
        body: JSON.stringify({ postId, action: 'comment', comment: commentText })
      });
      
      if (response.ok) {
        setNewComments({ ...newComments, [postId]: '' });
        // Refresh post details to get updated comments
        const detailRes = await fetch(`/api/community?postId=${postId}`, {
          headers: { 'Authorization': `Bearer ${session?.access_token}` }
        });
        if (detailRes.ok) {
          const details = await detailRes.json();
          setPosts(prev => prev.map(post => 
            post._id === postId ? {
              ...post,
              comments: (details.comments || []).map((c: any) => ({
                user: { name: c.user_name || 'Anonymous' },
                text: c.comment,
                createdAt: c.created_at,
              }))
            } : post
          ));
        }
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  }, [newComments, isVerified]);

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
              <h3 className="text-lg font-semibold text-yellow-800 mb-3">Community Verification Required</h3>
              <p className="text-sm text-yellow-700 mb-4">To access community features, verify with your college email and ID</p>
              <form onSubmit={async (e) => {
                e.preventDefault();
                setVerificationError('');
                
                if (!otpSent) {
                  setSubmitLoading(true);
                  if (!verificationForm.name || !verificationForm.collegeId || !verificationForm.collegeEmail) {
                    setVerificationError('All fields are required');
                    setSubmitLoading(false);
                    return;
                  }
                  
                  try {
                    const { data: { session } } = await supabase.auth.getSession();
                    const response = await fetch('/api/auth/verify-otp', {
                      method: 'POST',
                      headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session?.access_token}`
                      },
                      body: JSON.stringify({
                        action: 'send',
                        name: verificationForm.name,
                        collegeId: verificationForm.collegeId,
                        collegeEmail: verificationForm.collegeEmail,
                      }),
                    });
                    
                    const data = await response.json();
                    if (data.success) {
                      setOtpSent(true);
                      setVerificationError('');
                    } else {
                      setVerificationError(data.message);
                    }
                  } catch (error) {
                    setVerificationError('Failed to send OTP');
                  } finally {
                    setSubmitLoading(false);
                  }
                } else {
                  setSubmitLoading(true);
                  if (!verificationForm.otp || verificationForm.otp.length !== 6) {
                    setVerificationError('Enter valid 6-digit OTP');
                    setSubmitLoading(false);
                    return;
                  }
                  
                  try {
                    const { data: { session } } = await supabase.auth.getSession();
                    const response = await fetch('/api/auth/verify-otp', {
                      method: 'POST',
                      headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${session?.access_token}`
                      },
                      body: JSON.stringify({
                        action: 'verify',
                        collegeEmail: verificationForm.collegeEmail,
                        otp: verificationForm.otp,
                      }),
                    });
                    
                    const data = await response.json();
                    if (data.success) {
                      console.log('Verification successful - showing community');
                      setIsVerified(true);
                      setOtpSent(false);
                      setVerificationForm({ name: '', collegeId: '', collegeEmail: '', otp: '' });
                      setVerificationError('');
                    } else {
                      setVerificationError(data.message);
                    }
                  } catch (error) {
                    setVerificationError('Verification failed');
                  } finally {
                    setSubmitLoading(false);
                  }
                }
              }} className="space-y-3">
                {!otpSent ? (
                  <>
                    <input
                      type="text"
                      placeholder="Full Name"
                      className="w-full border rounded-lg px-3 py-2"
                      value={verificationForm.name}
                      onChange={(e) => setVerificationForm({ ...verificationForm, name: e.target.value })}
                      required
                    />
                    <input
                      type="text"
                      placeholder="College ID No."
                      className="w-full border rounded-lg px-3 py-2"
                      value={verificationForm.collegeId}
                      onChange={(e) => setVerificationForm({ ...verificationForm, collegeId: e.target.value })}
                      required
                    />
                    <input
                      type="email"
                      placeholder="College Email (name@atharvacoe.ac.in)"
                      className="w-full border rounded-lg px-3 py-2"
                      value={verificationForm.collegeEmail}
                      onChange={(e) => setVerificationForm({ ...verificationForm, collegeEmail: e.target.value })}
                      required
                    />
                  </>
                ) : (
                  <>
                    <p className="text-sm text-green-700">OTP sent to {verificationForm.collegeEmail}</p>
                    <input
                      type="text"
                      placeholder="Enter 6-digit OTP"
                      maxLength={6}
                      className="w-full border rounded-lg px-3 py-2"
                      value={verificationForm.otp}
                      onChange={(e) => setVerificationForm({ ...verificationForm, otp: e.target.value })}
                      required
                    />
                  </>
                )}
                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitLoading}
                    className="bg-primary-600 hover:bg-primary-700 text-white font-semibold px-4 py-2 rounded-lg disabled:opacity-60"
                  >
                    {submitLoading ? 'Processing...' : otpSent ? 'Verify OTP' : 'Send OTP'}
                  </button>
                  {otpSent && (
                    <button
                      type="button"
                      onClick={() => { setOtpSent(false); setVerificationForm({ ...verificationForm, otp: '' }); }}
                      className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg"
                    >
                      Back
                    </button>
                  )}
                  {verificationError && <span className="text-red-600 text-sm">{verificationError}</span>}
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              {!isVerified ? (
                <div className="bg-white rounded-lg p-8 border text-center">
                  <div className="text-6xl mb-4">🔒</div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">Verification Required</h3>
                  <p className="text-gray-600">Complete verification above to view and interact with community posts</p>
                </div>
              ) : (
                <>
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
                      {tab === 'all' ? 'All' : tab === 'project' ? '🚀 Projects' : tab === 'lost' ? 'Lost & Found' : tab === 'sell' ? 'Buy & Sell' : tab.charAt(0).toUpperCase() + tab.slice(1)}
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
                    <input
                      type="text"
                      placeholder="Post title (optional)"
                      value={newPost.title}
                      onChange={(e) => setNewPost({ ...newPost, title: e.target.value })}
                      className="w-full border rounded-lg px-3 py-2"
                    />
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
                      </div>
                      <p className="text-gray-700 mb-2">{post.content}</p>
                      {post.image_url && <img src={post.image_url} alt="Post" className="rounded-lg max-h-64 object-cover mb-2" />}
                      <div className="text-sm text-gray-500 mb-3">
                        {post.author.name} · {new Date(post.createdAt).toLocaleDateString()}
                      </div>
                      <div className="flex items-center gap-3 mb-3">
                        <button
                          onClick={() => handleLike(post._id)}
                          disabled={!isVerified}
                          className={`px-3 py-1 rounded text-sm ${
                            userLikes[post._id] ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                          } ${!isVerified ? 'opacity-50 cursor-not-allowed' : 'hover:bg-opacity-80'}`}
                        >
                          {userLikes[post._id] ? '❤️' : '🤍'} {post.likes.length}
                        </button>
                        <span className="text-sm text-gray-500">💬 {post.comments.length} comments</span>
                      </div>
                      
                      {/* Comments Section */}
                      <div className="border-t pt-3">
                        <h4 className="text-sm font-semibold text-gray-900 mb-2">Comments</h4>
                        <div className="space-y-2 mb-3">
                          {post.comments.map((comment: any, idx: number) => (
                            <div key={idx} className="bg-gray-50 rounded p-2">
                              <div className="text-sm text-gray-800">{comment.text}</div>
                              <div className="text-xs text-gray-500 mt-1">
                                {comment.user?.name || 'User'} · {new Date(comment.createdAt).toLocaleString()}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder={isVerified ? 'Add a comment...' : 'Verify to comment'}
                            disabled={!isVerified}
                            className="flex-1 border rounded px-3 py-2 text-sm disabled:bg-gray-100"
                            value={newComments[post._id] || ''}
                            onChange={(e) => setNewComments({ ...newComments, [post._id]: e.target.value })}
                          />
                          <button
                            onClick={() => handleAddComment(post._id)}
                            disabled={!isVerified}
                            className="px-3 py-2 bg-primary-600 text-white rounded text-sm disabled:bg-gray-300"
                          >
                            Send
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
            )}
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