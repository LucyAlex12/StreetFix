import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, StyleSheet, Alert, ImageBackground, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { supabase } from '@/lib/supabase';

export default function Profile(){
 const router=useRouter();
 const[email,setEmail]=useState('Not signed in');const[initial,setInitial]=useState('S');const fade=useRef(new Animated.Value(0)).current;
 useEffect(()=>{supabase.auth.getUser().then(({data})=>{const value=data.user?.email??'Not signed in';setEmail(value);setInitial(value.charAt(0).toUpperCase());});Animated.timing(fade,{toValue:1,duration:600,useNativeDriver:true}).start();},[]);
 async function signOut(){const{error}=await supabase.auth.signOut();if(error)Alert.alert('Sign out failed',error.message);else {setEmail('Not signed in');router.replace('/(auth)');}}
 return <Animated.ScrollView style={s.page} contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
  <ImageBackground source={{uri:'https://upload.wikimedia.org/wikipedia/commons/8/87/Street_view_of_Lagos_street_.jpg'}} imageStyle={s.coverImage} style={s.cover}><View style={s.coverShade}/><Text style={s.coverBrand}>STREETFIX</Text><Text style={s.coverTitle}>Your voice.{ '\n' }Your community.</Text></ImageBackground>
  <Animated.View style={[s.profileCard,{opacity:fade}]}>
   <View style={s.avatar}><Text style={s.avatarText}>{initial}</Text></View>
   <Text style={s.profileTitle}>Your account</Text><Text style={s.email}>{email}</Text>
   <View style={s.divider}/>
   <View style={s.infoRow}><View style={s.infoIcon}><Ionicons name="shield-checkmark-outline" size={18} color="#1457D9"/></View><View style={s.infoText}><Text style={s.infoTitle}>Community first</Text><Text style={s.infoCopy}>Your reports help make local spaces safer.</Text></View></View>
   <View style={s.infoRow}><View style={[s.infoIcon,{backgroundColor:'#E7F8F1'}]}><Ionicons name="heart-outline" size={18} color="#159B69"/></View><View style={s.infoText}><Text style={s.infoTitle}>Your impact matters</Text><Text style={s.infoCopy}>Keep speaking up for the change you want.</Text></View></View>
  </Animated.View>
  <View style={s.about}><Text style={s.aboutTitle}>ABOUT STREETFIX</Text><Text style={s.aboutCopy}>StreetFix connects residents with the issues affecting their neighbourhoods. Report problems, follow progress and help build better communities.</Text><View style={s.version}><Ionicons name="location" size={13} color="#1457D9"/><Text style={s.versionText}>Made for communities. Built for change.</Text></View></View>
  <Pressable style={({pressed})=>[s.signOut,pressed&&{opacity:.75}]} onPress={signOut}><Ionicons name="log-out-outline" size={18} color="#D34B4B"/><Text style={s.signOutText}>Sign out</Text></Pressable>
 </Animated.ScrollView>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#F4F7FC'},body:{padding:18,paddingBottom:40,gap:16},cover:{height:220,borderRadius:23,overflow:'hidden',justifyContent:'flex-end',padding:21,backgroundColor:'#18345F'},coverImage:{borderRadius:23},coverShade:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(8,25,50,.58)'},coverBrand:{fontSize:10,fontWeight:'900',letterSpacing:2.5,color:'#CFE0FF',marginBottom:10},coverTitle:{fontSize:30,lineHeight:33,fontWeight:'900',color:'#fff'},
 profileCard:{backgroundColor:'#fff',borderRadius:20,padding:20,borderWidth:1,borderColor:'#E7ECF4',marginTop:23},avatar:{width:62,height:62,borderRadius:21,backgroundColor:'#1457D9',alignItems:'center',justifyContent:'center',marginTop:-49,borderWidth:5,borderColor:'#fff'},avatarText:{fontSize:25,fontWeight:'900',color:'#fff'},profileTitle:{fontSize:19,fontWeight:'900',color:'#172944',marginTop:13},email:{fontSize:12,color:'#8491A5',marginTop:5},divider:{height:1,backgroundColor:'#EDF1F6',marginVertical:17},infoRow:{flexDirection:'row',alignItems:'center',gap:12,marginBottom:14},infoIcon:{width:38,height:38,borderRadius:12,backgroundColor:'#EAF1FF',alignItems:'center',justifyContent:'center'},infoText:{flex:1},infoTitle:{fontSize:12,fontWeight:'900',color:'#172944'},infoCopy:{fontSize:10,color:'#8794A8',marginTop:3},
 about:{backgroundColor:'#EAF1FF',borderRadius:17,padding:17},aboutTitle:{fontSize:9,fontWeight:'900',letterSpacing:1.4,color:'#1457D9'},aboutCopy:{fontSize:11,lineHeight:18,color:'#526A91',marginTop:8},version:{flexDirection:'row',alignItems:'center',gap:6,marginTop:13},versionText:{fontSize:10,fontWeight:'800',color:'#1457D9'},signOut:{backgroundColor:'#fff',borderWidth:1,borderColor:'#F2DCDC',padding:15,borderRadius:14,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9},signOutText:{fontSize:12,fontWeight:'900',color:'#D34B4B'}
});