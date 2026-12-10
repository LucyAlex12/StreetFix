import { useCallback, useEffect, useRef, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, Image, Animated, Pressable } from 'react-native';
import { useFocusEffect, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';

const visuals:Record<string,string>={
 'Potholes':'https://upload.wikimedia.org/wikipedia/commons/f/f9/A_mud_filled_pothole_on_a_road_in_Lagos%2C_Nigeria.jpg',
 'Waste':'https://upload.wikimedia.org/wikipedia/commons/c/ce/Mushin_Market%2C_Lagos-Nigeria.jpg',
 'Drainage':'https://upload.wikimedia.org/wikipedia/commons/4/45/Flooded_road_in_Lagos.jpg',
 'Street Light':'https://upload.wikimedia.org/wikipedia/commons/8/87/Street_view_of_Lagos_street_.jpg',
 'Road Damage':'https://upload.wikimedia.org/wikipedia/commons/0/03/A_road_in_Mushin%2C_Lagos.jpg'
};
function ReportCard({item,index}:{item:any,index:number}){
 const y=useRef(new Animated.Value(18)).current;const opacity=useRef(new Animated.Value(0)).current;
 useEffect(()=>{Animated.parallel([Animated.spring(y,{toValue:0,delay:index*70,useNativeDriver:true}),Animated.timing(opacity,{toValue:1,duration:450,delay:index*70,useNativeDriver:true})]).start();},[index,opacity,y]);
 const status=String(item.status??'Submitted');const resolved=status.toLowerCase().includes('resolv')||status.toLowerCase().includes('clos');
 return <Animated.View style={{opacity,transform:[{translateY:y}]}}><View style={s.card}>
  <Image source={{uri:visuals[item.category]??visuals['Road Damage']}} style={s.thumb}/>
  <View style={s.cardBody}>
   <View style={s.cardTop}><Text style={s.category}>{item.category}</Text><View style={[s.statusPill,resolved?s.resolved:s.pending]}><View style={[s.statusDot,resolved?s.resolvedDot:s.pendingDot]}/><Text style={[s.statusText,resolved?s.resolvedText:s.pendingText]}>{status}</Text></View></View>
   <Text style={s.desc} numberOfLines={2}>{item.description}</Text>
   <View style={s.metaRow}><Ionicons name="location-outline" size={12} color="#8794A8"/><Text style={s.meta} numberOfLines={1}>{item.address||'Location not provided'}</Text></View>
   <View style={s.cardBottom}><Text style={s.ticket}>{item.ticket_code}</Text><Text style={s.meta}>Submitted {item.created_at?new Date(item.created_at).toLocaleDateString():''}</Text></View>
  </View>
 </View></Animated.View>;
}
export default function Reports(){
 const[items,setItems]=useState<any[]>([]);const[refreshing,setRefreshing]=useState(false);const[filter,setFilter]=useState('All');
 const load=async()=>{const{data:{user}}=await supabase.auth.getUser();if(!user){setItems([]);return;}const{data,error}=await supabase.from('reports').select('id,ticket_code,category,description,address,status,created_at').eq('user_id',user.id).order('created_at',{ascending:false});if(!error)setItems(data??[]);};
 useFocusEffect(useCallback(()=>{load();},[]));
 const shown=filter==='All'?items:items.filter(x=>filter==='Resolved'?String(x.status).toLowerCase().includes('resolv')||String(x.status).toLowerCase().includes('clos'):!String(x.status).toLowerCase().includes('resolv')&&!String(x.status).toLowerCase().includes('clos'));
 return <View style={s.page}>
  <View style={s.header}><View><Text style={s.kicker}>YOUR COMMUNITY IMPACT</Text><Text style={s.title}>My reports</Text><Text style={s.subtitle}>Every report is a step towards change.</Text></View><View style={s.countBubble}><Text style={s.countNumber}>{items.length}</Text><Text style={s.countLabel}>TOTAL</Text></View></View>
  <View style={s.filterRow}>{['All','In progress','Resolved'].map(f=><Pressable key={f} onPress={()=>setFilter(f)} style={[s.filter,filter===f&&s.filterActive]}><Text style={[s.filterText,filter===f&&s.filterTextActive]}>{f}</Text></Pressable>)}</View>
  <FlatList data={shown} keyExtractor={x=>x.id} contentContainerStyle={s.list} showsVerticalScrollIndicator={false} refreshControl={<RefreshControl tintColor="#1457D9" refreshing={refreshing} onRefresh={async()=>{setRefreshing(true);await load();setRefreshing(false);}}/>} ListEmptyComponent={<View style={s.empty}><View style={s.emptyIcon}><Ionicons name="documents-outline" size={32} color="#1457D9"/></View><Text style={s.emptyTitle}>{filter==='All'?'Your impact starts here':'No reports in this filter'}</Text><Text style={s.emptyCopy}>{filter==='All'?'When you report an issue, you can track its progress right here.':'Try another filter to see your reports.'}</Text>{filter==='All'&&<Link href="/(tabs)/new-report" asChild><Pressable style={s.emptyButton}><Text style={s.emptyButtonText}>Create your first report</Text><Ionicons name="arrow-forward" size={15} color="#fff"/></Pressable></Link>}</View>} renderItem={({item,index})=><ReportCard item={item} index={index}/>}/>
 </View>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#F4F7FC',paddingTop:22},header:{paddingHorizontal:20,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},kicker:{fontSize:9,fontWeight:'900',letterSpacing:1.4,color:'#8290A5'},title:{fontSize:29,fontWeight:'900',color:'#13233F',marginTop:4},subtitle:{fontSize:11,color:'#8794A8',marginTop:4},countBubble:{width:58,height:58,borderRadius:19,backgroundColor:'#1457D9',alignItems:'center',justifyContent:'center'},countNumber:{fontSize:21,fontWeight:'900',color:'#fff'},countLabel:{fontSize:8,fontWeight:'900',letterSpacing:1,color:'#DCE8FF'},
 filterRow:{flexDirection:'row',gap:8,paddingHorizontal:20,marginTop:22,marginBottom:13},filter:{paddingHorizontal:14,paddingVertical:9,borderRadius:22,backgroundColor:'#fff',borderWidth:1,borderColor:'#E5EBF4'},filterActive:{backgroundColor:'#1457D9',borderColor:'#1457D9'},filterText:{fontSize:10,fontWeight:'800',color:'#8290A5'},filterTextActive:{color:'#fff'},list:{paddingHorizontal:18,paddingBottom:30,flexGrow:1},
 card:{backgroundColor:'#fff',borderRadius:17,marginBottom:12,overflow:'hidden',borderWidth:1,borderColor:'#E8EDF5',flexDirection:'row',minHeight:142},thumb:{width:104,height:'100%',backgroundColor:'#DCE5F2'},cardBody:{flex:1,padding:12},cardTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:5},category:{fontSize:12,fontWeight:'900',color:'#172944',flex:1},statusPill:{flexDirection:'row',alignItems:'center',gap:5,paddingHorizontal:7,paddingVertical:5,borderRadius:20},pending:{backgroundColor:'#FFF4E4'},resolved:{backgroundColor:'#E7F8F0'},statusDot:{width:5,height:5,borderRadius:4},pendingDot:{backgroundColor:'#E99A2B'},resolvedDot:{backgroundColor:'#159B69'},statusText:{fontSize:8,fontWeight:'900'},pendingText:{color:'#B87413'},resolvedText:{color:'#16845C'},desc:{fontSize:11,lineHeight:16,color:'#5E6E84',marginTop:8},metaRow:{flexDirection:'row',alignItems:'center',gap:4,marginTop:8},meta:{fontSize:9,color:'#8B98AA',flexShrink:1},cardBottom:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderTopWidth:1,borderTopColor:'#F0F3F8',paddingTop:8,marginTop:8},ticket:{fontSize:9,fontWeight:'900',color:'#1457D9'},
 empty:{alignItems:'center',justifyContent:'center',paddingHorizontal:35,paddingVertical:70},emptyIcon:{width:72,height:72,borderRadius:24,backgroundColor:'#EAF1FF',alignItems:'center',justifyContent:'center',marginBottom:16},emptyTitle:{fontSize:17,fontWeight:'900',color:'#172944'},emptyCopy:{fontSize:11,lineHeight:18,color:'#8794A8',textAlign:'center',marginTop:7},emptyButton:{backgroundColor:'#1457D9',paddingHorizontal:17,paddingVertical:12,borderRadius:12,flexDirection:'row',alignItems:'center',gap:9,marginTop:18},emptyButtonText:{color:'#fff',fontWeight:'900',fontSize:11}
});