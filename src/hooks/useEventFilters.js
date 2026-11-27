import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";

export function useEventFilters(){
    const [searchParams , setSearchParams] = useSearchParams();

    const filters = useMemo(() => {
    return {
      format: searchParams.get("format") || "",
      isPaid:
      searchParams.get("isPaid") === "true" ? true : searchParams.get("isPaid") === "false" ? false : "",
      category : searchParams.get("category") || ""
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
    //  if(filters.format){
    //   params.set("format", filters.format);
    //  }
    //  if(filters.isPaid !== ""){
    //   params.set("isPaid",String(filters.isPaid))
    //  }
    //  if(filters.category){
    //     params.set("category", filters.category)
    //  }

     return params.toString();
    }

    return{
        apiQueryString,
        updateParams,
        searchParams,
        filters,
    }
}