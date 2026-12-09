console.log('aaaa')
const togglebtn = document.getElementById("togglebtn")
const lightbulb = document.getElementById("lightbulb")
const totaltoggledhome = document.getElementById("totaltoggled")
const historyhome = document.getElementById("history")
const lasttoggledhome = document.getElementById("lasttoggled")
const bulbimghome = document.getElementById("bulbimg")
const showmore = document.getElementById("showall")
let showingmore = false

const db = supabase.createClient(
    "https://ctyweecibecrroikllqu.supabase.co",
    "sb_publishable_Ic4NyMXqAk0re3g2QAuSHg_wCx0GKRt"
)


function parseSqlTimestamptz(ts) {
  const date = new Date(ts);
  if (isNaN(date)) return "invalid date";

  const parts = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short",
  }).formatToParts(date);

  const get = (type) => parts.find((p) => p.type === type).value;

  const month = get("month").toLowerCase();
  const hour = get("hour") === "24" ? "0" : get("hour");

  return `${month} ${get("day")}, ${get("year")}, ${hour}:${get("minute")}, ${get("timeZoneName")}`;
}


async function load() {
    let historytext = "history: <br>"
    const { data: lightstatus, error: lightstatuserr } = await db
            .from('stats')
            .select("currentstatus")
            .single();
    let togglebtntext = "turn the light "
    if (lightstatus.currentstatus){ // light is on
        togglebtntext += "off"
        bulbimghome.src = "bulbon1.png"
        document.body.style.backgroundColor = "white"
        document.body.style.color = "black"
    } else{ // light is off
        togglebtntext += "on"
        bulbimghome.src = "bulboff.png"
        document.body.style.backgroundColor = "black"
        document.body.style.color = "white"

    }
    togglebtn.innerText = togglebtntext


    const { data, error } = await db
            .from('stats')
            .select("totaltoggled")
            .eq("id", 1)
            .single();

      if (error) return console.error(error);
      totaltoggledhome.textContent = "all-time lightbulb switches: " + data.totaltoggled

    const { data: historydat1, error: historyerr1 } = await db
            .from('history')
            .select("toggledto")
            .order("id", { ascending: false });
    
    const { data: historydat2, error: historyerr2 } = await db
            .from('history')
            .select("toggledatetime")
            .order("id", { ascending: false });
            

    const { data: lasttoggleddat, error: lasttogglederr } = await db
            .from('stats')
            .select("lasttoggled")
            .order("id", { ascending: false })
            .single();

      if (error) return console.error(lasttogglederr);

      let historylimit = 0
      if (showingmore || historydat1.length<5){
         historylimit = historydat1.length;
      } else{
        console.log("not showing more")
         historylimit = 5
      }

      for (let i = 0; i<historylimit; i++){
        const ctoggledto = historydat1[i].toggledto
        const ctoggledatetime = parseSqlTimestamptz(historydat2[i].toggledatetime)
        let displayedtoggled = "off"
        if (ctoggledto){
            displayedtoggled = "on"
        }
        historytext += "toggled to " + displayedtoggled + " at " + (ctoggledatetime) + "<br>"
      }
      historyhome.innerHTML = historytext;
      lasttoggledhome.innerText = "last toggled: " + parseSqlTimestamptz(lasttoggleddat.lasttoggled)

}
showmore.addEventListener('click', e =>{
        console.log("clicked")
        console.log(showingmore)
        showingmore = !showingmore
        if (showingmore){
            showmore.innerText = "show less"
        } else{
            showmore.innerText = "show more"
        }
        load()

      })

load()

async function lightbulbbutton(){
    const {data, error} = await db.rpc("lightbulbclick");
    if (error) return console.error(error);
    load()
}

togglebtn.addEventListener('click', e =>{
    lightbulbbutton();
})