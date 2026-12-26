const {onRequest}=require('firebase-functions/v2/https');
exports.blogShare=onRequest({region:'us-central1',cors:true},async(req,res)=>{
 const id=String(req.query.id||'').replace(/\D/g,'');
 if(!id){res.redirect('https://jorgeranilla.com/blog/latest-posts');return;}
 try{
  const r=await fetch('https://memoria-efimera.blogspot.com/feeds/posts/default?alt=json&max-results=50');
  const d=await r.json(); const e=(d.feed.entry||[]).find(x=>x.id.$t.endsWith('-'+id));
  if(!e){res.redirect('https://jorgeranilla.com/blog/latest-posts');return;}
  const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
  const title=esc(e.title.$t);
  const text=esc((e.content?e.content.$t:'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim().slice(0,200));
  const m=(e.content?e.content.$t:'').match(/<img[^>]+src="([^"]+)"/);
  const img=m?m[1].replace(/\/s\d+(-c)?\//,'/s1200/'):'https://jorgeranilla.com/images/og-banner.png';
  const life=(e.category||[]).some(c=>c.term==='Life Updates');
  const dest=`https://jorgeranilla.com/blog/${life?'life-updates':'latest-posts'}-individual?id=${id}`;
  res.set('Cache-Control','public,max-age=3600'); const bot=/facebookexternalhit|Facebot|Twitterbot|WhatsApp|LinkedInBot/i.test(req.get('user-agent')||''); const redir=bot?'':`${redir}`;
  res.send(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${title} | Jorge Ranilla</title><meta property="og:url" content="https://share.jorgeranilla.com/blogShare?id=${id}"><meta property="og:type" content="article"><meta property="og:title" content="${title}"><meta property="og:description" content="${text}"><meta property="og:image" content="${img}"><meta name="twitter:card" content="summary_large_image">${redir}</head><body><a href="${dest}">${title}</a></body></html>`);
 }catch(err){res.redirect('https://jorgeranilla.com/blog/latest-posts');}
});
