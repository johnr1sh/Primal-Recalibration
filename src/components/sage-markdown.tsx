'use client';

import React from 'react';

function inlineParts(value:string):React.ReactNode[]{
  const pattern=/(`[^`\n]+`|\*\*[^*\n]+\*\*|__[^_\n]+__|\*[^*\n]+\*|_[^_\n]+_|~~[^~\n]+~~|\[[^\]]+\]\(https?:\/\/[^\s)]+\))/g;
  return value.split(pattern).filter(Boolean).map((part,index)=>{
    if(part.startsWith('`')&&part.endsWith('`'))return <code key={index}>{part.slice(1,-1)}</code>;
    if((part.startsWith('**')&&part.endsWith('**'))||(part.startsWith('__')&&part.endsWith('__')))return <strong key={index}>{part.slice(2,-2)}</strong>;
    if(part.startsWith('~~')&&part.endsWith('~~'))return <del key={index}>{part.slice(2,-2)}</del>;
    if((part.startsWith('*')&&part.endsWith('*'))||(part.startsWith('_')&&part.endsWith('_')))return <em key={index}>{part.slice(1,-1)}</em>;
    const link=part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if(link)return <a key={index} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    return part;
  });
}

export function SageMarkdown({content}:{content:string}){
  const lines=content.normalize('NFC').replace(/\r\n?/g,'\n').split('\n');
  const blocks:React.ReactNode[]=[];
  let paragraph:string[]=[];
  let list:string[]=[];
  let listType:'ul'|'ol'|null=null;
  let code:string[]=[];
  let inCode=false;
  const flushParagraph=()=>{if(paragraph.length){blocks.push(<p key={'p'+blocks.length}>{inlineParts(paragraph.join(' '))}</p>);paragraph=[];}};
  const flushList=()=>{if(list.length&&listType){const Tag=listType;blocks.push(<Tag key={'l'+blocks.length}>{list.map((item,index)=><li key={index}>{inlineParts(item)}</li>)}</Tag>);}list=[];listType=null;};
  const flushCode=()=>{blocks.push(<pre key={'c'+blocks.length}><code>{code.join('\n')}</code></pre>);code=[];};
  for(const line of lines){
    if(line.trim().startsWith('```')){flushParagraph();flushList();if(inCode)flushCode();inCode=!inCode;continue;}
    if(inCode){code.push(line);continue;}
    const trimmed=line.trim();
    if(!trimmed){flushParagraph();flushList();continue;}
    const heading=trimmed.match(/^(#{1,3})\s+(.+)$/);
    if(heading){flushParagraph();flushList();const level=heading[1].length;const value=inlineParts(heading[2]);if(level===1)blocks.push(<h3 key={'h'+blocks.length}>{value}</h3>);else if(level===2)blocks.push(<h4 key={'h'+blocks.length}>{value}</h4>);else blocks.push(<h5 key={'h'+blocks.length}>{value}</h5>);continue;}
    const quote=trimmed.match(/^>\s?(.*)$/);
    if(quote){flushParagraph();flushList();blocks.push(<blockquote key={'q'+blocks.length}>{inlineParts(quote[1])}</blockquote>);continue;}
    const bullet=trimmed.match(/^[-*+]\s+(.+)$/);
    const numbered=trimmed.match(/^\d+[.)]\s+(.+)$/);
    if(bullet||numbered){flushParagraph();const nextType=bullet?'ul':'ol';if(listType&&listType!==nextType)flushList();listType=nextType;list.push((bullet||numbered)![1]);continue;}
    flushList();paragraph.push(trimmed);
  }
  flushParagraph();flushList();if(inCode)flushCode();
  return <div className="admin-sage-markdown">{blocks}</div>;
}
