export const formatAmPmWithTime = (time:string) => {
const [hours] = time.split(":").map(Number)
if(hours >= 12 ){
    return `${time} PM`
}
else{
     return `${time} AM`
}

}


export const formatAmPmWithoutTime = (time:string) => {
const [hours] = time.split(":").map(Number)
if(hours >= 12 ){
    return `PM`
}
else{
     return `AM`
}

}
