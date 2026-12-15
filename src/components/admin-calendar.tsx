"use client";

import { useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, MapPin } from "lucide-react";

type CalendarEntry = {
  id:string; entry_type:string; title:string; starts_at:string|null; ends_at:string|null;
  location:string|null; published:boolean;
};
type CalendarEnquiry = {
  id:string; name:string; message:string; enquiry_type?:"booking"|"message";
  preferred_at?:string|null; booking_status?:"pending"|"confirmed"|"declined"|"completed"|null;
};
type CalendarItem = {
  id:string; title:string; dateKey:string; time:string; kind:"booking"|"event";
  detail:string; status:string;
};

function dateKey(date:Date){
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Australia/Brisbane",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(date);
  const part=(name:string)=>parts.find(item=>item.type===name)?.value||"";
  return part("year")+"-"+part("month")+"-"+part("day");
}
function monthTitle(date:Date){
  return new Intl.DateTimeFormat("en-AU",{month:"long",year:"numeric",timeZone:"UTC"}).format(date);
}
function timeLabel(value:string|null|undefined){
  if(!value)return "Time not set";
  const date=new Date(value);
  if(!Number.isFinite(date.getTime()))return "Time not set";
  return new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Brisbane",hour:"numeric",minute:"2-digit"}).format(date)+" AEST";
}
function legacyBookingDate(item:CalendarEnquiry){
  if(item.preferred_at)return item.preferred_at;
  if(!item.message.startsWith("BOOKING REQUEST"))return null;
  const date=item.message.split(/\r?\n/).find(line=>line.startsWith("Preferred date:"))?.slice("Preferred date:".length).trim();
  const time=item.message.split(/\r?\n/).find(line=>line.startsWith("Preferred time:"))?.match(/\d{2}:\d{2}/)?.[0]||"09:00";
  if(!date)return null;
  const parsed=new Date(date+"T"+time+":00+10:00");
  return Number.isFinite(parsed.getTime())?parsed.toISOString():null;
}

export function AdminCalendar({entries,enquiries}:{entries:CalendarEntry[];enquiries:CalendarEnquiry[]}){
  const [month,setMonth]=useState(()=>new Date(Date.UTC(new Date().getUTCFullYear(),new Date().getUTCMonth(),1)));
  const [selected,setSelected]=useState(()=>dateKey(new Date()));
  const items=useMemo<CalendarItem[]>(()=>{
    const events=entries.filter(item=>item.entry_type==="event"&&item.starts_at).map(item=>({
      id:"event-"+item.id,title:item.title,dateKey:dateKey(new Date(item.starts_at!)),time:timeLabel(item.starts_at),
      kind:"event" as const,detail:item.location||"Website event",status:item.published?"Published":"Draft"
    }));
    const bookings=enquiries.filter(item=>item.enquiry_type==="booking"||item.message.startsWith("BOOKING REQUEST")).flatMap(item=>{
      const value=legacyBookingDate(item);
      if(!value)return [];
      const status=item.booking_status||"pending";
      return [{id:"booking-"+item.id,title:item.name,dateKey:dateKey(new Date(value)),time:timeLabel(value),
        kind:"booking" as const,detail:"Conversation request",status:status==="pending"?"Awaiting review":status.charAt(0).toUpperCase()+status.slice(1)}];
    });
    return [...events,...bookings].sort((a,b)=>a.dateKey.localeCompare(b.dateKey)||a.time.localeCompare(b.time));
  },[entries,enquiries]);
  const firstDay=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth(),1));
  const offset=(firstDay.getUTCDay()+6)%7;
  const gridStart=new Date(Date.UTC(month.getUTCFullYear(),month.getUTCMonth(),1-offset));
  const days=Array.from({length:42},(_,index)=>new Date(Date.UTC(gridStart.getUTCFullYear(),gridStart.getUTCMonth(),gridStart.getUTCDate()+index)));
  const selectedItems=items.filter(item=>item.dateKey===selected);
  const monthItems=items.filter(item=>item.dateKey.startsWith(month.getUTCFullYear()+"-"+String(month.getUTCMonth()+1).padStart(2,"0")));
  const moveMonth=(amount:number)=>setMonth(current=>new Date(Date.UTC(current.getUTCFullYear(),current.getUTCMonth()+amount,1)));
  const today= dateKey(new Date());

  return <section className="admin-calendar">
    <div className="admin-calendar-heading">
      <div><span className="admin-about-eyebrow">SCHEDULE</span><h2>{monthTitle(month)}</h2><p>Website events and requested coaching conversations in one place.</p></div>
      <div className="admin-calendar-tools">
        <button type="button" className="admin-secondary-action" onClick={()=>{const now=new Date();setMonth(new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),1)));setSelected(dateKey(now));}}>Today</button>
        <button type="button" className="admin-icon-button" aria-label="Previous month" onClick={()=>moveMonth(-1)}><ChevronLeft size={17}/></button>
        <button type="button" className="admin-icon-button" aria-label="Next month" onClick={()=>moveMonth(1)}><ChevronRight size={17}/></button>
      </div>
    </div>
    <div className="admin-calendar-layout">
      <div className="admin-calendar-board">
        <div className="admin-calendar-weekdays">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day=><span key={day}>{day}</span>)}</div>
        <div className="admin-calendar-days">
          {days.map(day=>{
            const key=day.toISOString().slice(0,10);
            const dayItems=items.filter(item=>item.dateKey===key);
            const inMonth=day.getUTCMonth()===month.getUTCMonth();
            return <button type="button" key={key} className={"admin-calendar-day"+(!inMonth?" outside":"")+(selected===key?" selected":"")+(today===key?" today":"")} onClick={()=>setSelected(key)} aria-pressed={selected===key} aria-label={new Intl.DateTimeFormat("en-AU",{dateStyle:"full",timeZone:"UTC"}).format(day)+", "+dayItems.length+" scheduled item(s)"}>
              <span>{day.getUTCDate()}</span>
              {dayItems.length>0&&<i className="admin-calendar-dots" aria-hidden="true">{dayItems.slice(0,3).map(item=><b key={item.id} className={item.kind}/>)}</i>}
              {dayItems.length>3&&<small>+{dayItems.length-3}</small>}
            </button>;
          })}
        </div>
      </div>
      <aside className="admin-calendar-agenda">
        <div className="admin-calendar-agenda-head"><span>SELECTED DAY</span><b>{new Intl.DateTimeFormat("en-AU",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(selected+"T12:00:00Z"))}</b></div>
        {selectedItems.length?selectedItems.map(item=><article className="admin-calendar-item" key={item.id}>
          <span className={"admin-calendar-item-type "+item.kind}>{item.kind==="booking"?"Booking":"Event"}</span>
          <b>{item.title}</b><small><Clock3 size={13}/>{item.time}</small>
          <small>{item.kind==="event"&&item.detail!=="Website event"?<MapPin size={13}/>:<CalendarDays size={13}/>} {item.detail}</small>
          <em>{item.status}</em>
        </article>):<div className="admin-calendar-empty"><CalendarDays size={22}/><p>Nothing scheduled for this day.</p></div>}
      </aside>
    </div>
    <div className="admin-calendar-legend"><span><i className="booking"/> Booking request</span><span><i className="event"/> Website event</span><small>{monthItems.length} item(s) this month</small></div>
  </section>;
}
