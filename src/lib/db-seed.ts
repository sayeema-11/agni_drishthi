
import { initializeFirebase } from '@/firebase';
import { collection, doc, setDoc, getDocs, query, limit } from 'firebase/firestore';

const ZONES = [
  {id: "ut-forest", name:"Uttarakhand Forest", lat:30.0668, lng:79.0193, state:"Uttarakhand", type: "National Park"},
  {id: "ban-reserve", name:"Bandipur Tiger Reserve", lat:11.6727, lng:76.6343, state:"Karnataka", type: "Tiger Reserve"},
  {id: "kaziranga", name:"Kaziranga", lat:26.5775, lng:93.1711, state:"Assam", type: "National Park"},
  {id: "west-ghats", name:"Western Ghats", lat:10.3528, lng:76.5120, state:"Kerala", type: "Biodiversity Hotspot"},
  {id: "sundarbans", name:"Sundarbans", lat:21.9497, lng:88.9088, state:"West Bengal", type: "Mangrove Forest"},
  {id: "simlipal", name:"Simlipal", lat:21.8437, lng:86.4543, state:"Odisha", type: "Biosphere Reserve"},
  {id: "mudumalai", name:"Mudumalai", lat:11.5716, lng:76.5260, state:"Tamil Nadu", type: "Tiger Reserve"},
  {id: "nagarhole", name:"Nagarhole", lat:12.0488, lng:76.1318, state:"Karnataka", type: "National Park"},
  {id: "jim-corbett", name:"Jim Corbett", lat:29.5300, lng:78.7747, state:"Uttarakhand", type: "Tiger Reserve"},
  {id: "melghat", name:"Melghat", lat:21.4533, lng:77.1547, state:"Maharashtra", type: "Tiger Reserve"}
];

const HELP_CENTRES = [
  {district:"Chamoli", state:"Uttarakhand", range_office_name:"Kedarnath Wildlife Division", contact_number:"01372-252087"},
  {district:"Chamarajanagar", state:"Karnataka", range_office_name:"Bandipur Tiger Reserve", contact_number:"08229-236043"},
  {district:"Golaghat", state:"Assam", range_office_name:"Kaziranga Field Director", contact_number:"03776-268006"},
  {district:"Palakkad", state:"Kerala", range_office_name:"Silent Valley National Park", contact_number:"04924-243225"},
  {district:"South 24 Parganas", state:"West Bengal", range_office_name:"Sundarbans Tiger Reserve", contact_number:"03210-255205"},
  {district:"Mayurbhanj", state:"Odisha", range_office_name:"Simlipal Tiger Reserve", contact_number:"06792-252593"},
  {district:"Nilgiris", state:"Tamil Nadu", range_office_name:"Mudumalai Tiger Reserve", contact_number:"04266-285005"},
  {district:"Kodagu", state:"Karnataka", range_office_name:"Nagarhole Tiger Reserve", contact_number:"08274-252041"},
  {district:"Nainital", state:"Uttarakhand", range_office_name:"Jim Corbett Field Director", contact_number:"05942-251489"},
  {district:"Amravati", state:"Maharashtra", range_office_name:"Melghat Tiger Reserve", contact_number:"07220-223503"}
];

export async function seedDatabase() {
  const { firestore: db } = initializeFirebase();
  
  try {
    const zonesSnap = await getDocs(query(collection(db, 'zones'), limit(1)));
    if (zonesSnap.empty) {
      for (const zone of ZONES) {
        await setDoc(doc(db, 'zones', zone.id), zone);
      }
    }

    const helpSnap = await getDocs(query(collection(db, 'help_centres'), limit(1)));
    if (helpSnap.empty) {
      for (const hc of HELP_CENTRES) {
        await setDoc(doc(collection(db, 'help_centres')), hc);
      }
    }
  } catch (e) {
    console.error("Seeding Error:", e);
  }
}
