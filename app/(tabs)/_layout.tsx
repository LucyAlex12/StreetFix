import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
export default function TabLayout(){
 return <Tabs screenOptions={{
  headerShown:false,
  tabBarActiveTintColor:'#1457D9',
  tabBarInactiveTintColor:'#94A1B4',
  tabBarStyle:{height:70,paddingTop:9,paddingBottom:10,backgroundColor:'#FFFFFF',borderTopColor:'#E8EDF5',borderTopWidth:1,elevation:12,shadowColor:'#172944',shadowOpacity:.06,shadowRadius:12,shadowOffset:{width:0,height:-4}},
  tabBarLabelStyle:{fontSize:9,fontWeight:'800',marginTop:2},
  tabBarItemStyle:{paddingVertical:2}
 }}>
  <Tabs.Screen name="index" options={{title:'Home',tabBarIcon:({color,size,focused})=><Ionicons name={focused?'home':'home-outline'} color={color} size={size}/>}}/>
  <Tabs.Screen name="new-report" options={{title:'Report',tabBarIcon:({color,size,focused})=><Ionicons name={focused?'add-circle':'add-circle-outline'} color={color} size={size}/>}}/>
  <Tabs.Screen name="reports" options={{title:'My Reports',tabBarIcon:({color,size,focused})=><Ionicons name={focused?'documents':'documents-outline'} color={color} size={size}/>}}/>
  <Tabs.Screen name="profile" options={{title:'Profile',tabBarIcon:({color,size,focused})=><Ionicons name={focused?'person':'person-outline'} color={color} size={size}/>}}/>
 </Tabs>;
}