export function createMailer({apiKey=process.env.RESEND_API_KEY,from=process.env.NUA_MAIL_FROM||process.env.AFRITRACK_MAIL_FROM,fetchImpl=fetch}={}){
 return {enabled:Boolean(apiKey&&from),async send({email,url,purpose}){
  if(!apiKey||!from)throw Object.assign(Error('Account email is not configured.'),{status:503});
  const response=await fetchImpl('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(10000),headers:{Authorization:`Bearer ${apiKey}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[email],subject:purpose==='reset'?'Reset your NUA password':'Verify your NUA email',text:`${purpose==='reset'?'Choose a new password':'Verify your email'} using this link within 30 minutes:\n\n${url}\n\nIf you did not request this, ignore this email.`})});
  if(!response.ok)throw Object.assign(Error('Account email is temporarily unavailable. Please try again later.'),{status:503});
 }};
}
