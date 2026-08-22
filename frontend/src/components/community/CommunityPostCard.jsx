function CommunityPostCard({ post }) {
  const author = post.author || {}
  const name = `${author.firstName || 'Globe'} ${author.lastName || 'traveller'}`
  const initial = (author.firstName || 'G').slice(0, 1).toUpperCase()
  return <article className="grid gap-0 border-b border-mist py-5 sm:grid-cols-[58px_1fr] sm:gap-4"><div className="mb-3 grid h-11 w-11 place-items-center overflow-hidden rounded-full border border-coral bg-sage-light font-serif font-bold text-coral sm:mb-0">{author.photoUrl ? <img className="h-full w-full object-cover" src={author.photoUrl} alt="" /> : initial}</div><div className="overflow-hidden border border-mist bg-white"><div className="aspect-[2/1] bg-sage-light bg-cover bg-center" style={{ backgroundImage: post.imageUrl ? `url(${post.imageUrl})` : undefined }} /><div className="p-5"><div className="mb-2 flex items-center justify-between gap-3"><p className="text-[10px] font-bold uppercase tracking-[1.7px] text-coral">{post.type || 'Story'}</p><p className="text-xs text-sage">By {name}</p></div><h2 className="font-serif text-2xl text-ink">{post.title || 'A travel story'}</h2><p className="mt-2 text-sm leading-6 text-muted">{post.content || 'A story from the road.'}</p><div className="mt-5 flex gap-5 border-t border-mist pt-3 text-xs font-bold text-sage"><span>♡ {post.reactionCounts?.LIKE || 0} likes</span><span>▱ {post.reactionCounts?.SAVE || 0} saves</span></div></div></div></article>
}

export default CommunityPostCard
