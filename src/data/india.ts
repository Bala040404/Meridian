import rawDistrictIndex from './india-districts-index.json';

export type IndiaZone = 'North' | 'South' | 'East & NE' | 'West & Central';
export type IndiaRegionKind = 'State' | 'Union Territory';

export interface IndianStateEntry {
  id: string; // matches id in src/data/india-states.json
  name: string;
  capital: string;
  kind: IndiaRegionKind;
  zone: IndiaZone;
}

export type TamilNaduZone = 'Northern' | 'Western' | 'Central' | 'Delta' | 'Southern';

export interface TamilNaduDistrictEntry {
  id: string; // matches id in src/data/tamil-nadu-districts.json
  name: string;
  zone: TamilNaduZone;
  headquarters: string;
}

export interface IndianDistrictEntry {
  id: string;
  name: string;
  stateId: string;
  stateName: string;
  zone?: TamilNaduZone;
  headquarters?: string;
}

export const INDIA_ZONES: IndiaZone[] = ['North', 'South', 'East & NE', 'West & Central'];
export const TN_ZONES: TamilNaduZone[] = ['Northern', 'Western', 'Central', 'Delta', 'Southern'];

export const INDIAN_STATES: IndianStateEntry[] = [
  // 28 Official Indian States
  { id: '28', name: 'Andhra Pradesh', capital: 'Amaravati', kind: 'State', zone: 'South' },
  { id: '12', name: 'Arunachal Pradesh', capital: 'Itanagar', kind: 'State', zone: 'East & NE' },
  { id: '18', name: 'Assam', capital: 'Dispur', kind: 'State', zone: 'East & NE' },
  { id: '10', name: 'Bihar', capital: 'Patna', kind: 'State', zone: 'East & NE' },
  { id: '22', name: 'Chhattisgarh', capital: 'Raipur', kind: 'State', zone: 'West & Central' },
  { id: '30', name: 'Goa', capital: 'Panaji', kind: 'State', zone: 'West & Central' },
  { id: '24', name: 'Gujarat', capital: 'Gandhinagar', kind: 'State', zone: 'West & Central' },
  { id: '6', name: 'Haryana', capital: 'Chandigarh', kind: 'State', zone: 'North' },
  { id: '2', name: 'Himachal Pradesh', capital: 'Shimla', kind: 'State', zone: 'North' },
  { id: '20', name: 'Jharkhand', capital: 'Ranchi', kind: 'State', zone: 'East & NE' },
  { id: '29', name: 'Karnataka', capital: 'Bengaluru', kind: 'State', zone: 'South' },
  { id: '32', name: 'Kerala', capital: 'Thiruvananthapuram', kind: 'State', zone: 'South' },
  { id: '23', name: 'Madhya Pradesh', capital: 'Bhopal', kind: 'State', zone: 'West & Central' },
  { id: '27', name: 'Maharashtra', capital: 'Mumbai', kind: 'State', zone: 'West & Central' },
  { id: '14', name: 'Manipur', capital: 'Imphal', kind: 'State', zone: 'East & NE' },
  { id: '17', name: 'Meghalaya', capital: 'Shillong', kind: 'State', zone: 'East & NE' },
  { id: '15', name: 'Mizoram', capital: 'Aizawl', kind: 'State', zone: 'East & NE' },
  { id: '13', name: 'Nagaland', capital: 'Kohima', kind: 'State', zone: 'East & NE' },
  { id: '21', name: 'Odisha', capital: 'Bhubaneswar', kind: 'State', zone: 'East & NE' },
  { id: '3', name: 'Punjab', capital: 'Chandigarh', kind: 'State', zone: 'North' },
  { id: '8', name: 'Rajasthan', capital: 'Jaipur', kind: 'State', zone: 'North' },
  { id: '11', name: 'Sikkim', capital: 'Gangtok', kind: 'State', zone: 'East & NE' },
  { id: '33', name: 'Tamil Nadu', capital: 'Chennai', kind: 'State', zone: 'South' },
  { id: '36', name: 'Telangana', capital: 'Hyderabad', kind: 'State', zone: 'South' },
  { id: '16', name: 'Tripura', capital: 'Agartala', kind: 'State', zone: 'East & NE' },
  { id: '9', name: 'Uttar Pradesh', capital: 'Lucknow', kind: 'State', zone: 'North' },
  { id: '5', name: 'Uttarakhand', capital: 'Dehradun', kind: 'State', zone: 'North' },
  { id: '19', name: 'West Bengal', capital: 'Kolkata', kind: 'State', zone: 'East & NE' },

  // Union Territories (present in india-states.json)
  { id: '35', name: 'Andaman & Nicobar', capital: 'Sri Vijaya Puram', kind: 'Union Territory', zone: 'South' },
  { id: '4', name: 'Chandigarh', capital: 'Chandigarh', kind: 'Union Territory', zone: 'North' },
  { id: '26', name: 'Dadra & Nagar Haveli', capital: 'Silvassa', kind: 'Union Territory', zone: 'West & Central' },
  { id: '25', name: 'Daman & Diu', capital: 'Daman', kind: 'Union Territory', zone: 'West & Central' },
  { id: '7', name: 'Delhi', capital: 'New Delhi', kind: 'Union Territory', zone: 'North' },
  { id: '1', name: 'Jammu & Kashmir', capital: 'Srinagar / Jammu', kind: 'Union Territory', zone: 'North' },
  { id: '37', name: 'Ladakh', capital: 'Leh', kind: 'Union Territory', zone: 'North' },
  { id: '31', name: 'Lakshadweep', capital: 'Kavaratti', kind: 'Union Territory', zone: 'South' },
  { id: '34', name: 'Puducherry', capital: 'Puducherry', kind: 'Union Territory', zone: 'South' },
];

export const TAMIL_NADU_DISTRICTS: TamilNaduDistrictEntry[] = [
  { id: '610', name: 'Ariyalur', zone: 'Central', headquarters: 'Ariyalur' },
  { id: '730', name: 'Chengalpattu', zone: 'Northern', headquarters: 'Chengalpattu' },
  { id: '568', name: 'Chennai', zone: 'Northern', headquarters: 'Chennai' },
  { id: '569', name: 'Coimbatore', zone: 'Western', headquarters: 'Coimbatore' },
  { id: '570', name: 'Cuddalore', zone: 'Northern', headquarters: 'Cuddalore' },
  { id: '571', name: 'Dharmapuri', zone: 'Western', headquarters: 'Dharmapuri' },
  { id: '572', name: 'Dindigul', zone: 'Central', headquarters: 'Dindigul' },
  { id: '573', name: 'Erode', zone: 'Western', headquarters: 'Erode' },
  { id: '729', name: 'Kallakurichi', zone: 'Northern', headquarters: 'Kallakurichi' },
  { id: '574', name: 'Kanchipuram', zone: 'Northern', headquarters: 'Kanchipuram' },
  { id: '575', name: 'Kanyakumari', zone: 'Southern', headquarters: 'Nagercoil' },
  { id: '576', name: 'Karur', zone: 'Central', headquarters: 'Karur' },
  { id: '577', name: 'Krishnagiri', zone: 'Western', headquarters: 'Krishnagiri' },
  { id: '578', name: 'Madurai', zone: 'Southern', headquarters: 'Madurai' },
  { id: '735', name: 'Mayiladuthurai', zone: 'Delta', headquarters: 'Mayiladuthurai' },
  { id: '579', name: 'Nagapattinam', zone: 'Delta', headquarters: 'Nagapattinam' },
  { id: '580', name: 'Namakkal', zone: 'Western', headquarters: 'Namakkal' },
  { id: '581', name: 'Perambalur', zone: 'Central', headquarters: 'Perambalur' },
  { id: '582', name: 'Pudukkottai', zone: 'Central', headquarters: 'Pudukkottai' },
  { id: '583', name: 'Ramanathapuram', zone: 'Southern', headquarters: 'Ramanathapuram' },
  { id: '731', name: 'Ranipet', zone: 'Northern', headquarters: 'Ranipet' },
  { id: '584', name: 'Salem', zone: 'Western', headquarters: 'Salem' },
  { id: '585', name: 'Sivaganga', zone: 'Southern', headquarters: 'Sivaganga' },
  { id: '733', name: 'Tenkasi', zone: 'Southern', headquarters: 'Tenkasi' },
  { id: '586', name: 'Thanjavur', zone: 'Delta', headquarters: 'Thanjavur' },
  { id: '587', name: 'The Nilgiris', zone: 'Western', headquarters: 'Udhagamandalam (Ooty)' },
  { id: '588', name: 'Theni', zone: 'Southern', headquarters: 'Theni' },
  { id: '589', name: 'Thiruvallur', zone: 'Northern', headquarters: 'Thiruvallur' },
  { id: '590', name: 'Thiruvarur', zone: 'Delta', headquarters: 'Thiruvarur' },
  { id: '594', name: 'Thoothukudi', zone: 'Southern', headquarters: 'Thoothukudi' },
  { id: '591', name: 'Tiruchirappalli', zone: 'Central', headquarters: 'Tiruchirappalli' },
  { id: '592', name: 'Tirunelveli', zone: 'Southern', headquarters: 'Tirunelveli' },
  { id: '732', name: 'Tirupathur', zone: 'Northern', headquarters: 'Tirupathur' },
  { id: '634', name: 'Tiruppur', zone: 'Western', headquarters: 'Tiruppur' },
  { id: '593', name: 'Tiruvannamalai', zone: 'Northern', headquarters: 'Tiruvannamalai' },
  { id: '595', name: 'Vellore', zone: 'Northern', headquarters: 'Vellore' },
  { id: '596', name: 'Villupuram', zone: 'Northern', headquarters: 'Villupuram' },
  { id: '597', name: 'Virudhunagar', zone: 'Southern', headquarters: 'Virudhunagar' },
];

const TN_BY_ID = new Map(TAMIL_NADU_DISTRICTS.map((d) => [d.id, d]));

export const ALL_INDIAN_DISTRICTS: IndianDistrictEntry[] = (
  rawDistrictIndex as Array<{
    id: string;
    name: string;
    stateId: string;
    stateName: string;
  }>
).map((entry) => {
  if (entry.stateId === '33') {
    const tn = TN_BY_ID.get(entry.id);
    if (tn) {
      return {
        ...entry,
        zone: tn.zone,
        headquarters: tn.headquarters,
      };
    }
  }
  return entry;
});

const DISTRICTS_BY_STATE_ID = new Map<string, IndianDistrictEntry[]>();
for (const d of ALL_INDIAN_DISTRICTS) {
  const list = DISTRICTS_BY_STATE_ID.get(d.stateId) ?? [];
  list.push(d);
  DISTRICTS_BY_STATE_ID.set(d.stateId, list);
}

export function getDistrictsForState(stateId: string): IndianDistrictEntry[] {
  return DISTRICTS_BY_STATE_ID.get(stateId) ?? [];
}

export function getDistrictCountForState(stateId: string): number {
  return getDistrictsForState(stateId).length;
}

export function getIndianStateById(stateId: string): IndianStateEntry | undefined {
  return INDIAN_STATES.find((s) => s.id === stateId);
}

// Sorted alphabetically with Tamil Nadu first for quick selection, or pure alphabetical for browse
export const INDIAN_STATES_SORTED: IndianStateEntry[] = [...INDIAN_STATES].sort((a, b) =>
  a.name.localeCompare(b.name)
);
