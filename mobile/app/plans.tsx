import { useEffect,useState } from "react";
import { router } from "expo-router";
import { Text } from "react-native";
import { Copy } from "../components/Locale";
import { FieldAction,FieldState } from "../components/FieldKit";
import { Fold } from "../components/Flow";
import Screen from "../components/Screen";
import { api } from "../lib/api";
import { getFieldStyles,useAppearance } from "../theme";

type Plan={id:string;name:string;description:string;items:unknown[];proOnly:boolean};

export default function Plans(){
  const field=getFieldStyles(useAppearance());
  const [items,setItems]=useState<Plan[]>();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [selected,select]=useState("");
  async function load(){
    setError("");
    try{setItems((await api<{items:Plan[]}>("/api/plans/templates")).items)}
    catch{setError("Trainingspläne konnten nicht geladen werden.")}
  }
  useEffect(()=>{void load()},[]);
  async function start(id:string){
    if(busy)return;
    select(id);setBusy(true);setError("");
    try{
      await api("/api/plans/templates/"+id+"/start",{method:"POST"});
      router.navigate("/(tabs)/training");
    }catch(e){setError(e instanceof Error?e.message:"Plan konnte nicht gestartet werden.")}
    finally{setBusy(false)}
  }
  return <Screen>
    {!items && <FieldState loading={!error} error={error} retry={load}/>}
    {items?.length===0 && <Text style={field.body}><Copy text="Keine Trainingspläne verfügbar."/></Text>}
    {items?.map(plan=><Fold key={plan.id} initial={items.length===1} title={plan.name}
      detail={(plan.proOnly?"PRO":"Kostenlos")+" · "+plan.items.length+" Blöcke"}>
      <Text style={field.body}>{plan.description}</Text>
      <FieldAction label="Plan starten" disabled={busy} onPress={()=>void start(plan.id)}/>
      {selected===plan.id && <FieldState loading={busy} error={error}/>}
    </Fold>)}
  </Screen>;
}
