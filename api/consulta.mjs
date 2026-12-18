import service from '../dist/server/index.mjs'

// The endpoint only accepts an opaque public lookup route. The service validates
// each path segment again and supplies fixed upstream URLs and request headers.
export default async function consulta(req,res){
 const u=new URL(req.url,'https://ikusmed.invalid')
 const route=u.searchParams.get('ruta')||''
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Content-Type','application/json; charset=utf-8')
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;return res.end('{"ok":false,"error":"method"}')}
 if(u.searchParams.size!==1||route.length>90||!/^[a-z0-9-]+(?:\/[A-Za-z0-9_-]+){1,4}$/.test(route)){
  res.statusCode=400;return res.end('{"ok":false,"error":"invalid"}')
 }
 const result=await service.fetch(new Request('https://ikusmed.invalid/api/'+route))
 res.statusCode=result.status
 return res.end(req.method==='HEAD'?undefined:await result.text())
}
