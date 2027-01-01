import path from 'node:path'
import {config} from 'dotenv'
config({path:'../.env',quiet:true})
export default {agentRules:false,devIndicators:false,poweredByHeader:false,outputFileTracingRoot:path.resolve('..'),experimental:{agentUpgrade:false,cpus:3},async rewrites(){return [{source:'/api/:path*',destination:(process.env.API_URL||'http://127.0.0.1:4000')+'/api/:path*'}]},async headers(){return [{source:'/:path*',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'X-Frame-Options',value:'DENY'},{key:'Referrer-Policy',value:'no-referrer'}]}]}}