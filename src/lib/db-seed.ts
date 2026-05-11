
import { initializeFirebase } from '@/firebase';
import { collection, doc, setDoc, getDocs, query, limit } from 'firebase/firestore';

const ZONES = [
  // NORTH
  {id: "jim-corbett", name:"Jim Corbett National Park", lat:29.5300, lng:78.7747, state:"Uttarakhand", type: "Tiger Reserve"},
  {id: "rajaji", name:"Rajaji National Park", lat:30.0668, lng:78.1758, state:"Uttarakhand", type: "National Park"},
  {id: "valley-flowers", name:"Valley of Flowers", lat:30.7280, lng:79.6053, state:"Uttarakhand", type: "Biosphere Reserve"},
  {id: "dachigam", name:"Dachigam National Park", lat:34.1373, lng:75.0345, state:"Jammu & Kashmir", type: "National Park"},
  {id: "great-himalayan", name:"Great Himalayan National Park", lat:31.7300, lng:77.5100, state:"Himachal Pradesh", type: "World Heritage Site"},
  {id: "sariska", name:"Sariska Tiger Reserve", lat:27.2890, lng:76.4161, state:"Rajasthan", type: "Tiger Reserve"},
  {id: "ranthambore", name:"Ranthambore National Park", lat:26.0173, lng:76.5026, state:"Rajasthan", type: "Tiger Reserve"},

  // SOUTH
  {id: "avalahalli", name:"Avalahalli Forest", lat:13.1186, lng:77.5857, state:"Karnataka", type: "State Forest"},
  {id: "bandipur", name:"Bandipur Tiger Reserve", lat:11.6727, lng:76.6343, state:"Karnataka", type: "Tiger Reserve"},
  {id: "nagarhole", name:"Nagarhole National Park", lat:12.0488, lng:76.1318, state:"Karnataka", type: "National Park"},
  {id: "mudumalai", name:"Mudumalai Tiger Reserve", lat:11.5716, lng:76.5260, state:"Tamil Nadu", type: "Tiger Reserve"},
  {id: "periyar", name:"Periyar Tiger Reserve", lat:9.4674, lng:77.2385, state:"Kerala", type: "Tiger Reserve"},
  {id: "silent-valley", name:"Silent Valley National Park", lat:11.1300, lng:76.4300, state:"Kerala", type: "National Park"},
  {id: "eravikulam", name:"Eravikulam National Park", lat:10.2000, lng:77.0800, state:"Kerala", type: "National Park"},
  {id: "guindy", name:"Guindy National Park", lat:13.0100, lng:80.2200, state:"Tamil Nadu", type: "Smallest National Park"},
  {id: "bannerghatta", name:"Bannerghatta Biological Park", lat:12.8000, lng:77.5700, state:"Karnataka", type: "Biological Park"},

  // EAST & NORTH-EAST
  {id: "kaziranga", name:"Kaziranga National Park", lat:26.5775, lng:93.1711, state:"Assam", type: "National Park"},
  {id: "manas", name:"Manas National Park", lat:26.6594, lng:90.9392, state:"Assam", type: "Tiger Reserve"},
  {id: "namdapha", name:"Namdapha National Park", lat:27.4800, lng:96.3800, state:"Arunachal Pradesh", type: "National Park"},
  {id: "sundarbans", name:"Sundarbans National Park", lat:21.9497, lng:88.9088, state:"West Bengal", type: "Mangrove Forest"},
  {id: "simlipal", name:"Simlipal Biosphere Reserve", lat:21.8437, lng:86.4543, state:"Odisha", type: "Biosphere Reserve"},
  {id: "nokrek", name:"Nokrek National Park", lat:25.4800, lng:90.4500, state:"Meghalaya", type: "Biosphere Reserve"},

  // CENTRAL
  {id: "kanha", name:"Kanha Tiger Reserve", lat:22.3345, lng:80.6115, state:"Madhya Pradesh", type: "Tiger Reserve"},
  {id: "bandhavgarh", name:"Bandhavgarh National Park", lat:23.6938, lng:81.0267, state:"Madhya Pradesh", type: "National Park"},
  {id: "panna", name:"Panna National Park", lat:24.7100, lng:79.9100, state:"Madhya Pradesh", type: "Tiger Reserve"},
  {id: "pench", name:"Pench National Park", lat:21.6500, lng:79.2300, state:"Madhya Pradesh/Maharashtra", type: "Tiger Reserve"},
  {id: "indravati", name:"Indravati National Park", lat:19.0100, lng:80.5100, state:"Chhattisgarh", type: "Tiger Reserve"},

  // WEST
  {id: "gir", name:"Gir National Park", lat:21.1243, lng:70.8242, state:"Gujarat", type: "National Park"},
  {id: "melghat", name:"Melghat Tiger Reserve", lat:21.4533, lng:77.1547, state:"Maharashtra", type: "Tiger Reserve"},
  {id: "tadoba", name:"Tadoba Andhari Tiger Reserve", lat:20.2100, lng:79.3100, state:"Maharashtra", type: "Tiger Reserve"},
  {id: "marine-gujarat", name:"Marine National Park", lat:22.5000, lng:70.0000, state:"Gujarat", type: "Marine Reserve"},
  {id: "sanjay-gandhi", name:"Sanjay Gandhi National Park", lat:19.2200, lng:72.9100, state:"Maharashtra", type: "Urban National Park"}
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
    } else {
      // Ensure specific important nodes exist even if database has other data
      const criticalNodes = ["avalahalli", "guindy", "sanjay-gandhi"];
      for (const nodeId of criticalNodes) {
        const found = ZONES.find(z => z.id === nodeId);
        if (found) {
          await setDoc(doc(db, 'zones', nodeId), found, { merge: true });
        }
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
