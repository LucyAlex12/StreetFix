import { useRef, useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ScrollView, ImageBackground, Animated } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { supabase } from '@/lib/supabase';

const categories = [
  { label:'Potholes', icon:'car-sport-outline' as const },
  { label:'Waste', icon:'trash-outline' as const },
  { label:'Drainage', icon:'water-outline' as const },
  { label:'Street Light', icon:'bulb-outline' as const },
  { label:'Water/Pipe', icon:'water' as const },
  { label:'Road Damage', icon:'construct-outline' as const },
  { label:'Other', icon:'ellipsis-horizontal-circle-outline' as const },
];

export default function NewReport() {
  const [category,setCategory]=useState('Potholes');
  const [description,setDescription]=useState('');
  const [address,setAddress]=useState('');
  const [lga,setLga]=useState('');
  const [busy,setBusy]=useState(false);
  const [locationStatus,setLocationStatus]=useState('Add your location');
  const appear=useRef(new Animated.Value(0)).current;
  useState(() => { Animated.timing(appear,{toValue:1,duration:650,useNativeDriver:true}).start(); return 0; });

  async function submit() {
    if(description.trim().length<10){Alert.alert('Add a little more detail','Please describe the issue in at least 10 characters.');return;}
    if(!address.trim()){Alert.alert('Add a location','Enter a street, area or nearby landmark.');return;}
    setBusy(true);
    try {
      const {data:{user}}=await supabase.auth.getUser();
      if(!user){Alert.alert('Sign in required','Please sign in before submitting a report.');return;}
      const permission=await Location.requestForegroundPermissionsAsync();
      let latitude:number|null=null,longitude:number|null=null;
      if(permission.status==='granted'){
        const loc=await Location.getCurrentPositionAsync({});
        latitude=loc.coords.latitude;longitude=loc.coords.longitude;
      }
      const ticket_code='SF-'+Date.now().toString().slice(-8);
      const {error}=await supabase.from('reports').insert({ticket_code,user_id:user.id,category,description:description.trim(),address:address.trim(),lga:lga.trim(),latitude,longitude,status:'Submitted'});
      if(error)throw error;
      Alert.alert('You made a difference 🎉','Your report '+ticket_code+' has been submitted. You can follow its progress in My Reports.');
      setDescription('');setAddress('');setLga('');
    } catch(e:any){Alert.alert('Could not submit report',e.message??'Please try again.');}
    finally{setBusy(false);}
  }

  return (
    <ScrollView style={s.page} contentContainerStyle={s.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <ImageBackground source={{uri:'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=1200&q=85'}} imageStyle={s.bannerImage} style={s.banner}>
        <View style={s.bannerShade}/>
        <View style={s.bannerContent}><View style={s.bannerPill}><Ionicons name="camera-outline" size={13} color="#fff"/><Text style={s.bannerPillText}>COMMUNITY REPORT</Text></View><Text style={s.bannerTitle}>Let's fix what{ '\n' }needs fixing.</Text><Text style={s.bannerCopy}>A clear report is the first step towards real change.</Text></View>
      </ImageBackground>

      <Animated.View style={{opacity:appear,transform:[{translateY:appear.interpolate({inputRange:[0,1],outputRange:[18,0]})}]}}>
        <View style={s.progressRow}><View style={s.progressActive}/><View style={s.progressInactive}/><View style={s.progressInactive}/><Text style={s.progressLabel}>REPORT DETAILS</Text></View>
        <Text style={s.sectionTitle}>What is the issue?</Text>
        <Text style={s.sectionCopy}>Choose the category that best describes what you noticed.</Text>
        <View style={s.categoryGrid}>
          {categories.map(item=><Pressable key={item.label} onPress={()=>setCategory(item.label)} style={[s.categoryTile,category===item.label&&s.categorySelected]}><View style={[s.categoryIcon,category===item.label&&s.categoryIconSelected]}><Ionicons name={item.icon} size={20} color={category===item.label?'#fff':'#63738B'}/></View><Text style={[s.categoryText,category===item.label&&s.categoryTextSelected]}>{item.label}</Text>{category===item.label&&<Ionicons name="checkmark-circle" size={16} color="#1457D9" style={s.check}/>}</Pressable>)}
        </View>

        <Text style={s.label}>Describe what happened</Text>
        <TextInput style={[s.input,s.multiline]} multiline value={description} onChangeText={setDescription} placeholder="Tell us what you saw, how it affects people and any useful details..." placeholderTextColor="#A0AABC" textAlignVertical="top"/>
        <Text style={s.helper}>{description.length}/500 characters · At least 10 characters</Text>

        <View style={s.labelRow}><Text style={s.label}>Where is it happening?</Text><View style={s.locationTag}><Ionicons name="navigate" size={11} color="#16845C"/><Text style={s.locationTagText}>{locationStatus}</Text></View></View>
        <View style={s.inputWrap}><Ionicons name="location-outline" size={19} color="#8290A5"/><TextInput style={s.locationInput} value={address} onChangeText={setAddress} placeholder="Street, area or nearby landmark" placeholderTextColor="#A0AABC"/></View>
        <View style={s.inputWrap}><Ionicons name="map-outline" size={19} color="#8290A5"/><TextInput style={s.locationInput} value={lga} onChangeText={setLga} placeholder="Local Government Area (LGA)" placeholderTextColor="#A0AABC"/></View>
        <View style={s.infoBox}><Ionicons name="information-circle-outline" size={18} color="#1457D9"/><Text style={s.infoText}>We'll ask for location permission when you submit so we can attach your coordinates to the report.</Text></View>
        <Pressable style={({pressed})=>[s.button,(pressed||busy)&&{opacity:.8}]} onPress={submit} disabled={busy}><Text style={s.buttonText}>{busy?'Submitting your report...':'Submit report'}</Text><Ionicons name="arrow-forward" size={18} color="#fff"/></Pressable>
        <Text style={s.privacy}><Ionicons name="shield-checkmark-outline" size={12} color="#8A97AA"/> Your report helps build a better community.</Text>
      </Animated.View>
    </ScrollView>
  );
}

const s=StyleSheet.create({
 page:{flex:1,backgroundColor:'#F4F7FC'},body:{padding:18,paddingBottom:38,gap:15},
 banner:{height:190,borderRadius:22,overflow:'hidden',justifyContent:'flex-end',backgroundColor:'#18345F'},bannerImage:{borderRadius:22},bannerShade:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(8,25,50,.62)'},bannerContent:{padding:20},bannerPill:{flexDirection:'row',alignItems:'center',gap:6,marginBottom:10},bannerPillText:{fontSize:9,fontWeight:'900',letterSpacing:1.4,color:'#DCE8FF'},bannerTitle:{fontSize:29,lineHeight:32,fontWeight:'900',color:'#fff'},bannerCopy:{fontSize:12,color:'rgba(255,255,255,.82)',marginTop:7},
 progressRow:{flexDirection:'row',alignItems:'center',gap:5,marginTop:4},progressActive:{width:28,height:4,borderRadius:4,backgroundColor:'#1457D9'},progressInactive:{width:15,height:4,borderRadius:4,backgroundColor:'#DCE5F2'},progressLabel:{fontSize:9,fontWeight:'900',letterSpacing:1.2,color:'#8794A8',marginLeft:5},sectionTitle:{fontSize:22,fontWeight:'900',color:'#13233F',marginTop:2},sectionCopy:{fontSize:12,color:'#8491A5',marginTop:-9,lineHeight:18},
 categoryGrid:{flexDirection:'row',flexWrap:'wrap',gap:9},categoryTile:{width:'31.5%',minHeight:86,backgroundColor:'#fff',borderRadius:14,borderWidth:1,borderColor:'#E7ECF4',padding:10,justifyContent:'center',alignItems:'flex-start',position:'relative'},categorySelected:{backgroundColor:'#EEF4FF',borderColor:'#1457D9',borderWidth:1.5},categoryIcon:{width:32,height:32,borderRadius:10,backgroundColor:'#F1F4F9',alignItems:'center',justifyContent:'center',marginBottom:7},categoryIconSelected:{backgroundColor:'#1457D9'},categoryText:{fontSize:10,fontWeight:'800',color:'#627189'},categoryTextSelected:{color:'#1457D9'},check:{position:'absolute',right:8,top:8},
 label:{fontSize:12,fontWeight:'900',color:'#1C2E4C',marginTop:3},input:{backgroundColor:'#fff',borderWidth:1,borderColor:'#E1E8F2',borderRadius:14,padding:14,fontSize:13,color:'#172944'},multiline:{height:112},helper:{fontSize:10,color:'#9AA6B8',textAlign:'right',marginTop:-9},labelRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},locationTag:{flexDirection:'row',alignItems:'center',gap:4,backgroundColor:'#E8F7F0',paddingHorizontal:8,paddingVertical:5,borderRadius:20},locationTagText:{fontSize:9,color:'#16845C',fontWeight:'800'},inputWrap:{flexDirection:'row',alignItems:'center',gap:10,backgroundColor:'#fff',borderWidth:1,borderColor:'#E1E8F2',borderRadius:13,paddingHorizontal:13},locationInput:{flex:1,paddingVertical:14,fontSize:12,color:'#172944'},infoBox:{flexDirection:'row',gap:9,alignItems:'center',backgroundColor:'#EAF1FF',padding:12,borderRadius:12},infoText:{flex:1,fontSize:10,lineHeight:15,color:'#49658F'},button:{backgroundColor:'#1457D9',padding:17,borderRadius:14,alignItems:'center',justifyContent:'center',flexDirection:'row',gap:12,shadowColor:'#1457D9',shadowOpacity:.2,shadowRadius:12,shadowOffset:{width:0,height:6},elevation:4},buttonText:{color:'#fff',fontWeight:'900',fontSize:14},privacy:{textAlign:'center',fontSize:10,color:'#95A1B3'}
});