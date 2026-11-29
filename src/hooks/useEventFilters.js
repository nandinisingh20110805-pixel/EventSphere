import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export function useEventFilters(){
    const [searchParams , setSearchParams] = useSearchParams();

    const filters = useMemo(() => {
    return {
      format: searchParams.get("format") || "",
      isPaid:
      searchParams.get("isPaid") === "true" ? true : searchParams.get("isPaid") === "false" ? false : "",
      category : searchParams.get("category") || "",
      search : searchParams.get("search") || "",
      city : searchParams.get("city") || "",
      sort : searchParams.get("sort") || "startDate",
      order : searchParams.get("order") || "asc"
    };
  }, [searchParams]);

    // const filters = {
    //     format : searchParams.get("format") || "",
    //     isPaid : searchParams.get("isPaid") === "true" ? true : searchParams.get("isPaid") === "false" ? false : "",
    // }
   
    function updateParams(updates){
    const params = new URLSearchParams(searchParams);
        Object.entries(updates).forEach(([key,val]) => {
        if(val !== undefined && val !== "" && val !== null){
            params.set(key,String(val));
        }else {params.delete(key);}
        })
        setSearchParams(params); //updates the query string
    }

    function apiQueryString(){
    const params = new URLSearchParams(searchParams);
     if(filters.format){
      params.set("format", filters.format);
     }
     if(filters.isPaid !== ""){
      params.set("isPaid",String(filters.isPaid))
     }
     if(filters.category){
        params.set("category", filters.category)
     }
     if(filters.search){
        params.set("search", filters.search)
     }
     if(filters.city){
        params.set("city" , filters.city)
     }
     if(filters.sort){
        params.set("sort",filters.sort)
     }
     if(filters.order){
        params.set("order",filters.order)
     }
     return params.toString();
    }

    return{
        apiQueryString,
        updateParams,
        searchParams,
        filters,
    }
}