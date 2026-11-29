import { useEffect, useState } from "react";

export function UseDebouncing(value , delay = 350){
    const [debouncedValue , setdebouncedValue] = useState(value)
    useEffect(() => {
        const timer = setTimeout(() => {
            setdebouncedValue(value)
        }, delay);
        return () => {
            clearTimeout(timer);
        }
    },[value,delay])
    return debouncedValue;
}