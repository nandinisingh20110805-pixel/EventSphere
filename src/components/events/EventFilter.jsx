import { data, Link, useSearchParams } from "react-router";
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useDispatch, useSelector } from "react-redux";
import { addDays, endOfMonth, format, isSaturday, nextSaturday, parseISO, setDate } from "date-fns";
import { useEventFilters } from "@/hooks/useEventFilters";
import api from "@/lib/axios";
import { UseDebouncing } from "@/hooks/UseDebouncing";
import { Calendar, ChevronDown, MapPin, Rotate3D, RotateCcw, Search, VectorPolygon, X } from "lucide-react";
import {DayPicker} from "react-day-picker"

const CITIES = [
  "All",
  "Bengaluru",
  "Mumbai",
  "Delhi NCR",
  "Pune",
  "Hyderabad",
  "Jaipur",
  "Goa",
  "Kolkata",
  "Ahmedabad",
  "Chennai",
  "Chandigarh",
];

export const EventFilter = () => {
    const {filters,updateParams , searchParams, hasActiveFilters,resetFilters} = useEventFilters();
    const [categories, setCategories] = useState([]);
    const [isCategoryLoading, setCategoryLoading] = useState(true);
    const [searchVal, setSearchVal] = useState(filters.search);
    const debouncedValue = UseDebouncing(searchVal, 350);
    const [isDatePickerOpen, setDatePicker] = useState(false)
    const [calendarTab, setCalendarTab] = useState("dates")
    const [range, setRange] = useState({
      from : filters.startDate ? parseISO(filters.startDate) : null, 
      to : filters.endDate ? parseISO(filters.endDate) : null})

    const isDebouncing = searchVal.trim() !== filters.search;
    const [isMobile , setIsMobile] = useState(false);
    const datePicker = useRef(null);

    useEffect(() => {
      if(filters.search === ""){
        setSearchVal("");
      }
    }, [filters.search]);

    useEffect(() => {
      const trimmedVal = debouncedValue.trim();
      if(trimmedVal !== filters.search) updateParams({search : trimmedVal});
        
    } , [debouncedValue])

    function handlesearch(e){
      e.preventDefault();
      updateParams({search : searchVal.trim()});
    }

    function handleFormatChange(format){
      {
        updateParams({format : format});
      }
    }

    function handleEntry(entry){
      updateParams({isPaid : entry});
    }

    function handleChangeCity(city){
      updateParams({city : city === "All" ? "" : city})
    }

    function clearSearch(){
      setSearchVal("");
      // updateParams({search : ""});
    }

    function handleClearDates(e){
      e.stopPropagation();
      setRange({from : null , to : null});
      updateParams({startDate : undefined , endDate : undefined})
    }

    function handleSorting(value){
      const [sort, order] = value.split('_');
      updateParams({sort : sort, order : order})
    }

    function handleRangeSelect(r, triggerDate){
      if(!triggerDate){
        setRange({from : undefined , to : undefined});
        updateParams({startDate : null, endDate : null});
        return;
      }
      let clickedTime = new Date(triggerDate).getTime();
      let fromTime = range.from ? new Date(range.from).getTime() : undefined;
      let endTime = range.to ? new Date(range.to).getTime() : undefined;
      let isRangeActive = (fromTime && endTime && fromTime !== endTime)
      console.log(isRangeActive);
      let nextRange;

      if(clickedTime === fromTime || clickedTime === endTime){
        //double click
        nextRange = {from : triggerDate , to : triggerDate}
      }
      else if((clickedTime < fromTime || clickedTime > endTime) && isRangeActive){
        //reset
        nextRange = {from : triggerDate , to : triggerDate}
      }
      else if(clickedTime > fromTime){
        //range
        nextRange = {from : range.from , to : triggerDate};
      }
      else{
        nextRange = {from : triggerDate, to: triggerDate};
      }
      setRange(nextRange);
      updateParams({startDate : format(nextRange.from, 'yyyy-MM-dd'), 
        endDate : nextRange.to ? format(nextRange.to,'yyyy-MM-dd') : format(nextRange.from, 'yyyy-MM-dd')});
    }

    function applyPreset(id){
      const today = new Date();
      // let nextRange;

      // if(id === "today"){
      //   nextRange = {from : today , to : today}
      // }
      // if(id === "weekend"){
      //   const sat = isSaturday(today) ? today : nextSaturday(today);
      //   nextRange = {from : sat , to : addDays(sat,1)};
      // }

      // if(id === "week"){
      //   nextRange = {from : addDays(today,1), to : addDays(today,7)};
      // }

      // if(id === "month"){
      //   nextRange = {
      //     from : today,
      //     to : endOfMonth(today)
      //   }
      // }

      // if(id === "nextMonth"){
      //   nextRange = {
      //     from : addDays(endOfMonth(today),1),
      //     to : endOfMonth(addDays(endOfMonth(today),1))
      //   }
      // }

      const presets = {
        today : () => ({
          from : today , 
          to : today}),
        weekend : () => {
           const sat = isSaturday(today) ? today : nextSaturday(today);
           return {from : sat , to : addDays(sat,1)};
        },
        week : () => {
          return {from : addDays(today,1), to : addDays(today,7)};
        },
        month : () => {
          return {
          from : today,
          to : endOfMonth(today)
        }
        },
        nextMonth : () => {
          return {
          from : addDays(endOfMonth(today),1),
          to : endOfMonth(addDays(endOfMonth(today),1))
        }
        }
      }

      const rangeFun = presets[id];
      if(!rangeFun) return;

      const {from , to} = rangeFun();

      setRange({from, to});
        updateParams({startDate : format(from , "yyyy-MM-dd"),
          endDate : format(to, "yyyy-MM-dd")
        })
    }

    useEffect(() => {//for reset of filter date feature 
      if(!filters.startDate){
        setRange({from : null, to : null});
      }
    }, [filters.startDate])

    function dateLabel(){

      if(!range.from){
        return "Filter By Date"
      }

      //individual date selected
      if(new Date(range.from).getTime() === new Date(range.to).getTime()){
        return format(range.from, "MMM dd yyyy")
      }

      return `${format(range?.from, "MMM dd")} - ${format(range?.to, "MMM dd, yyyy")}`
    }

    async function fetchCategories() {
    try {
      setCategoryLoading(true);
      let { data } = await api.get("/api/categories");
      setCategories(data);
    } catch (error) {}
    finally{
      setCategoryLoading(false);
    }
  }

    useEffect(() => {
      if(!isDatePickerOpen) return;

      function closeDatePicker(e){
        if(datePicker.current && !datePicker.current.contains(e.target)){
          setDatePicker(false);
        }
      }

      document.addEventListener("click",closeDatePicker)

      return () => document.removeEventListener("click", closeDatePicker)
    }, [isDatePickerOpen])

    useEffect(()=> {
      function checkMobile(){
        if(window.innerWidth < 640){
        setIsMobile(true);
      }
      }
      checkMobile();
      window.addEventListener("resize",checkMobile);
      return () => window.removeEventListener("resize",checkMobile)
    },[])

  const totalCategoryEvent = useMemo(() => {
    return categories.reduce((acc,currVal) => {
    acc += currVal.eventCount;
    return acc;
    },0);
  },[categories])


    useEffect(() => {
    fetchCategories();
    }, []);

    const activeFormat = searchParams.get("format") || filters.format;
    const activeEntry = filters.isPaid;
    const activeCategory = filters.category;
    const activeSorting = `${filters.sort}_${filters.order}`

    return (
    <div className="space-y-4">
      {/* Top Search & Primary Filters Row */}
      <div className="bg-white rounded-2xl border border-[#EBE8DF] p-3 shadow-subtle flex flex-col md:flex-row items-stretch md:items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1">
          <span className="text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 text-xs">
            <Search className="h-4 w-4"/>
          </span>
          <search/>
          <form onSubmit={(e)=> {
            if(e.target.value === "") return;
            handlesearch(e);
          }}>
            <input
            value={searchVal}
              onChange={(e) => {
                setSearchVal(e.target.value)
              }}
              type="text"
              name="search"
              placeholder="Search by topic, category, artist, city, or venue..."
              className="w-full pl-9 pr-15 py-2 text-sm rounded-xl bg-[#FAF9F5] border border-[#DDD9CE] focus:bg-white focus:border-[#E65100] focus:ring-2 focus:ring-[#E65100]/20 text-[#111] placeholder-stone-400 outline-none transition-all"
            />
          </form>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              {isDebouncing && (
              <span className="w-3.5 h-3.5 border-2 border-stone-300 border-t-[#E65100] rounded-full animate-spin" />
            )}
            {
              searchVal && (
              <button
               onClick={clearSearch}
                type="button"
                aria-label="Clear search"
                className="text-stone-400 hover:text-stone-700 transition-colors p-0.5 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )
            }
          </div>
        </div>

        {/* City Filter */}
        <div className="relative min-w-[150px]">
          <span className="text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs">
            <MapPin className="h-4 w-4"/>
          </span>
          <select
          value={filters.city === "" ? "All Locations" : filters.city}
            onChange={(e) => handleChangeCity(e.target.value)}
            name="city"
            className="w-full pl-8 pr-7 py-2 text-xs font-medium rounded-xl bg-[#FAF9F5] border border-[#DDD9CE] focus:border-[#E65100] outline-none text-stone-800 appearance-none cursor-pointer"
          >
            {
              CITIES.map((city,i) => {
                return(
                  <option
                   value={city} key={i}>{city === "All" ? "All Locations" : city}</option>
                )
              })
            }
            {
              !CITIES.includes(filters.city) && (
                <option value={filters.city}>{filters.city}</option>
              )
            }
          </select>
          <span className="text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs">
            <ChevronDown className="h-4 w-4"/>
          </span>
        </div>

        {/* Date Filter */}
        <div className="relative min-w-35" ref={datePicker}>
          <button
          onClick={() => setDatePicker(prev => !prev)}
            type="button"
            className="flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-xl border transition-all cursor-pointer select-none bg-[#FAF9F5] border-[#DDD9CE] text-stone-700 hover:bg-stone-100"
          >
            <span>
              <Calendar className="h-4 w-4"/>
            </span>
            <span>{dateLabel()}</span>
            <span className="text-stone-400 text-xs">
              {
                range.from ? (<X
                   onClick={(e) => handleClearDates(e)}
                   className="w-3 h-3"/>) : 
                <ChevronDown className="w-3 h-3"/>
              }
            </span>
          </button>

          {
            isDatePickerOpen && <div className="fixed inset-x-3 top-20 sm:top-auto sm:inset-x-auto sm:absolute sm:right-0 sm:mt-2 z-50 bg-white rounded-3xl shadow-2xl border border-[#EBE8DF] p-4 sm:p-6 animate-in fade-in zoom-in-95 duration-150 max-h-[88vh] overflow-y-auto sm:max-h-none sm:overflow-visible w-auto sm:w-167.5 max-w-[calc(100vw-1.5rem)] sm:max-w-167.5">
                {/* Top Segmented Control (Dates vs Flexible) */}
                <div className="flex justify-center mb-4 sm:mb-5">
                  <div className="inline-flex p-1 bg-[#EBEAE5] rounded-full">
                    <button
                      type="button"
                      onClick={() => setCalendarTab("dates")}
                    className={`px-5 sm:px-7 py-1.5 sm:py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      calendarTab === "dates"
                        ? "bg-white text-stone-900 shadow-sm"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                    >
                      Dates
                    </button>
                    <button
                      type="button" 
                      onClick={() => setCalendarTab("flexible")}
                    className={`px-5 sm:px-7 py-1.5 sm:py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      calendarTab === "flexible"
                        ? "bg-white text-stone-900 shadow-sm"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                    >
                      Flexible
                    </button>
                  </div>
                </div>

                {calendarTab === 'dates' ? (
                  <>
                    <div className="flex justify-center overflow-x-auto py-1">
                       <DayPicker 
                       disabled={{before : new Date()}}
                       numberOfMonths={ isMobile ? 1 : 2}
                       mode="range"
                       selected={range}
                       onSelect={handleRangeSelect}
                       pagedNavigation
                       navLayout="around"
                       formatters={{
                        formatWeekdayName : (date) => {
                          return ["Sun", "Mon","Tue","Wed","Thu","Fri","Sat"][date.getDay()]
                        }
                       }}
                       className="airbnb-day-picker"
                       />
                    </div>
                  </>
                ) : (
                  <div className="py-6 px-3 space-y-4 max-w-lg mx-auto">
                    <div className="text-center">
                      <h4 className="text-sm font-bold text-stone-900">
                        When do you want to explore?
                      </h4>
                      <p className="text-xs text-stone-500 mt-1">
                        Pick a quick timeframe for upcoming gatherings
                      </p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                      {[
                        { id: 'today', label: 'Today', desc: 'Happening today' },
                        { id: 'weekend', label: 'This Weekend', desc: 'Upcoming Sat & Sun' },
                        { id: 'week', label: 'Next 7 Days', desc: 'Next seven days' },
                        { id: 'month', label: 'This Month', desc: 'Through month-end' },
                        { id: 'nextMonth', label: 'Next Month', desc: 'All of next month' },
                      ].map((p) => (
                        <button
                          onClick={() => applyPreset(p.id)}
                          key={p.id}
                          type="button"
                          className="p-3.5 rounded-2xl border border-[#E0DCCF] hover:border-stone-900 bg-[#FAF9F5] hover:bg-white text-left transition-all cursor-pointer group shadow-2xs hover:shadow-xs"
                        >
                          <div className="text-xs font-bold text-stone-800 group-hover:text-black">
                            {p.label}
                          </div>
                          <div className="text-[11px] text-stone-400 mt-1">
                            {p.desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Popover Footer */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 sm:pt-4 mt-3 border-t border-[#F2EFE8]">
                  <div className="text-xs text-stone-600 font-medium">
                    selected Date - {!range?.from ? "1. Click on a start date" : new Date(range?.from).getTime() === new Date(range?.to).getTime() ? format(range?.from , "yyyy-MM-dd") : `${format(range.from , "MMM dd,yyyy")} - ${format(range.to, "MMM dd,yyyy")}`
                   }
                  </div>
                  <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-3">
                     
                    {range.from && <button
                      onClick={handleClearDates}
                      type="button" 
                      className="text-xs text-stone-600 hover:text-stone-900 font-semibold cursor-pointer underline underline-offset-4"
                    >
                      Clear dates
                    </button> }
                    <button
                      onClick={() => setDatePicker(false)}
                      type="button"
                      className="px-6 py-2 bg-[#222222] hover:bg-black text-white text-xs font-semibold rounded-full cursor-pointer transition-all shadow-sm active:scale-95 ml-auto sm:ml-0"
                    >
                      Done
                    </button>
                  </div>
                </div>
              </div>
          }
        </div>

        {/* Sorting Dropdown */}
        <div className="relative min-w-[140px]">
          <select
            onChange={(e) => handleSorting(e.target.value)}
            value={activeSorting}
            name="sort"
            className="w-full px-3 py-2 text-xs font-medium rounded-xl bg-[#FAF9F5] border border-[#DDD9CE] focus:border-[#E65100] outline-none text-stone-800 appearance-none cursor-pointer"
          >
            <option value="startDate_asc">Earliest First</option>
            <option value="startDate_desc">Latest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="title_asc">Title: A – Z</option>
          </select>
          <span className="text-stone-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-xs">
            <ChevronDown className="h-3 w-3"/>
          </span>
        </div>

        {/* Reset Filters CTA */}
        {
         hasActiveFilters && <button
          onClick={(e) => {
            resetFilters();
            // handleClearDates(e);
            setDatePicker(false);
          }}
          type="button"
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition-colors shrink-0 cursor-pointer"
        >
          <span><RotateCcw className="h-4 w-4"/></span>
          <span>Reset</span>
        </button>
        }
      </div>


      {/* Categories horizontal pill bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {/* All Disciplines Pill */}
        <button
          type="button"
          onClick={() => updateParams({"category" : ""})}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${
            activeCategory === ""
              ? "bg-stone-800 text-white border-stone-800"
              : "bg-white border-[#DDD9CE] text-stone-600 hover:bg-stone-50"
          }`}
        >
          <span>All Categories</span>
          {
            !isCategoryLoading && <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-stone-100 text-stone-500 ${
                activeCategory === ""
                  ? "bg-white/20 text-white"
                  : "bg-stone-100 text-stone-600"
              }`}>
            {totalCategoryEvent}
          </span>
          }
        </button>

        {isCategoryLoading ? 
        [...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-8 w-24 rounded-full bg-stone-200 animate-pulse shrink-0"
              />
          ))
          :
          categories.map((category,i) => {
          return(
          <button
          key={i}
          type="button"
          onClick={() => updateParams({"category" : category.name})}
          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-150 cursor-pointer flex items-center gap-1.5 ${activeCategory === category.name ? "bg-stone-800 text-white border-stone-800" : "bg-white border-gray-400 text-stone-600 hover:bg-stone-50" } `}
          >
          <span>{category.name}</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-stone-100 text-stone-500 ${
                    activeCategory === category.name
                      ? "bg-white/20 text-white"
                      : "bg-stone-100 text-stone-600"
                  }`}>
            {category.eventCount || 0}
          </span>
          </button>
            )
          })
        }
        
      </div>

      {/* Format & Pricing Pills */}
      <div className="flex items-center justify-between text-xs text-stone-500 flex-wrap gap-2 pt-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-stone-700">Format:</span>
          {
            ["","in-person","online","hybrid"].map((f,i)=> {
             return(
                <button
                key={i}
                type="button"
                onClick={() => handleFormatChange(f)}
                className={`px-2.5 py-1 rounded-lg border text-xs font-medium capitalize transition-all cursor-pointer ${activeFormat === f ? "bg-stone-800 text-white border-stone-800" : "bg-white border-gray-400 text-stone-600 hover:bg-stone-50" } `}
                >
                 {f === "" ? "All Format" : f}
            </button>
             )
            })
          }
        </div>

        <div className="flex items-center gap-2">
          <span className="font-semibold text-stone-700">Pricing:</span>
          <button
            type="button"
            onClick={() => handleEntry("")}
            className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
              activeEntry === "" || null
                ? "bg-stone-800 text-white border-stone-800"
                : "bg-white border-[#DDD9CE] text-stone-600"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => handleEntry(false)}
            className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
              activeEntry === false
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-white border-[#DDD9CE] text-stone-600 hover:bg-stone-50"
            }`}
          >
            Free
          </button>
          <button
            type="button"
            onClick={() => handleEntry(true)}
            className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition-all cursor-pointer ${
              activeEntry === true
                ? "bg-stone-800 text-white border-stone-800"
                : "bg-white border-[#DDD9CE] text-stone-600 hover:bg-stone-50"
            }`}
          >
            Paid
          </button>
        </div>
      </div>
    </div>
  )
}
