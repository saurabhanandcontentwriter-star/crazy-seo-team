export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
export function getToken(){if(typeof window==="undefined")return "";return localStorage.getItem("av_token")||"";}
export async function api(path:string, options:RequestInit={}) {
 const headers=new Headers(options.headers); headers.set("Content-Type","application/json");
 const value=getToken(); if(value) headers.set("Authorization","Bearer "+value);
 const response=await fetch(API+path,{...options,headers,cache:"no-store"});
 const data=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(data.detail||"Request failed");
 return data;
}
