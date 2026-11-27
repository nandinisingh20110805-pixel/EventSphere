import { Link, useSearchParams } from "react-router-dom";
import React, { useEffect, useRef, useState } from 'react'
import api from "@/lib/axios";
import { EventCard } from "@/components/events/EventCard";
import {useInView} from "react-intersection-observer"
import { EventFilter } from "@/components/events/EventFilter";
import { useDispatch, useSelector } from "react-redux";
import { useEventFilters } from "@/hooks/useEventFilters";

export const ExplorePage = () => {
  const [events,setEvents] = useState([]);
  const [isLoading, setLoading] = useState(true);
  const [paginate, setpaginate] = useState(false);
  const [pagination, setPagination] = useState({
    nextPage : 1, 
    total : 0, 
    hasMore : false})

  const {filters, apiQueryString} = useEventFilters();

  const activeRequestId = useRef(0);

  const {ref,inView} = useInView({
    threshold : 0.5,
  });

  async function fetchEvents(page = 1, append = false){
    const thisrequestId = ++activeRequestId.current;

     if(page === 1) setLoading(true);
     else setpaginate(true);
     let str = [`${apiQueryString()}`, `page=${page}`].filter(Boolean).join("&");

      try{
      // const res = await api.get(`/api/events?page=${page}&${apiQueryString()}`);

      const res = await api.get(`/api/events?${str}`);

      if(thisrequestId !== activeRequestId.current){
        return
      }

      // setSearchParam(params);

      if(append){
        setEvents((prev) => [...prev,...res.data]);
      }else{
        setEvents(res.data);
      }
      setPagination(res.pagination);
      }catch(err){}
      finally{
        if(thisrequestId == activeRequestId.current){
          setLoading(false);
          setpaginate(false);
        }
      }
    }

  // useEffect(() => {
  //   const urlFormat = searchParam.get("format");
  //   const urlIsPaid = searchParam.get("isPaid");
  //   if(urlFormat){
  //     dispatch(setformat(urlFormat));
  //   }else{
  //     dispatch(setformat(""))
  //   }

  //   if(urlIsPaid){
  //     dispatch(setEntry(urlIsPaid === "true" ? true : false));
  //   }else{
  //     dispatch(setEntry(""))
  //   }

  // },[searchParam, dispatch])   

  useEffect(()=>{
    fetchEvents();
  },[filters])

  useEffect(()=>{
    if(inView && pagination.hasMore && !isLoading && !paginate) {
      let timer = setTimeout(() => {
        fetchEvents(pagination.nextPage,true);
      }, 200);
      return () => clearTimeout(timer);
    }
  },[inView])

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 pb-20">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111] tracking-tight">
          Explore Curated Gatherings
        </h1>
        <p className="text-sm text-stone-600">
          Discover summits, masterclasses, acoustic shows, and retreats across India
        </p>
      </div>

      {/* Filter and Search Bar */}
      <EventFilter/>

      {/* Results Header with Active Filter Tags */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500 pt-2 border-b border-[#EBE8DF] pb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span>
            Showing <strong className="text-stone-800">{events.length}</strong> events of {pagination.total}
          </span>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-orange-50 text-[#C2410C] border border-orange-200">
            <span>📍</span>
            <span>City: Bengaluru</span>
            <button
              type="button"
              className="hover:text-rose-700 ml-0.5 cursor-pointer"
              aria-label="Remove city filter"
            >
              ✕
            </button>
          </span>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-stone-100 text-stone-800 border border-stone-200">
            <span className="text-[#E65100]">🏷️</span>
            <span>Category: Technology & AI</span>
            <button
              type="button"
              className="hover:text-rose-700 ml-0.5 cursor-pointer"
              aria-label="Remove category filter"
            >
              ✕
            </button>
          </span>
        </div>
      </div>

      {/* Events Grid */}
      <div className="space-y-10"> 
          {isLoading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
    <div key={i} className="bg-white rounded-2xl border border-[#EAE7DC] overflow-hidden flex flex-col shadow-subtle">
      <div className="animate-pulse rounded-lg bg-[#EAE8DF]/80 w-full aspect-16/10" />
      <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          <div className="animate-pulse rounded-md bg-[#EAE8DF]/80 h-4 w-1/3" />
          <div className="animate-pulse rounded-md bg-[#EAE8DF]/80 h-5 w-4/5" />
        </div>
        <div className="pt-3 border-t border-[#F2EFE8] flex items-center justify-between">
          <div className="animate-pulse rounded-md bg-[#EAE8DF]/80 h-4 w-16" />
          <div className="animate-pulse rounded-md bg-[#EAE8DF]/80 h-4 w-12" />
        </div>
      </div>
    </div>
  ))}
            </div> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {
            events?.map((event)=>{
              return(
                <EventCard key={event._id} event={event}/>
              )
            })
          }          
        </div>}

        {/* Bottom indicator */}
        {/* sentinal element */}
        <div ref={ref} className="py-6 flex justify-center">
          {
            (events.length !== pagination.total) && setpaginate && (
              <div className="flex items-center gap-2 text-xs text-stone-500">
              <span className="w-4 h-4 border-2 border-[#E65100] border-t-transparent rounded-full animate-spin" />
              <span>Unfolding more community gatherings...</span>
            </div>
            )
          }
        </div>
      </div>
    </div>
  )
}
