import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, ImageBackground, Image, Animated } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '@/lib/supabase';

const categories = [
  { name: 'Potholes', icon: 'car-sport-outline' as const, image: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/A_mud_filled_pothole_on_a_road_in_Lagos%2C_Nigeria.jpg' },
  { name: 'Waste', icon: 'trash-outline' as const, image: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/Mushin_Market%2C_Lagos-Nigeria.jpg' },
  { name: 'Drainage', icon: 'water-outline' as const, image: 'https://upload.wikimedia.org/wikipedia/commons/4/45/Flooded_road_in_Lagos.jpg' },
  { name: 'Street lights', icon: 'bulb-outline' as const, image: 'https://upload.wikimedia.org/wikipedia/commons/8/87/Street_view_of_Lagos_street_.jpg' },
];

export default function Home() {
  const [count, setCount] = useState(0);
  const fade = useRef(new Animated.Value(0)).current;
  const rise = useRef(new Animated.Value(24)).current;
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    supabase.from('reports').select('id', { count: 'exact', head: true }).then(({ count }) => setCount(count ?? 0));
    Animated.parallel([
      Animated.timing(fade, { toValue: 1, duration: 750, useNativeDriver: true }),
      Animated.spring(rise, { toValue: 0, friction: 8, useNativeDriver: true }),
    ]).start();
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1.045, duration: 1300, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 1, duration: 1300, useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, []);

  return (
    <ScrollView style={s.page} contentContainerStyle={s.body} showsVerticalScrollIndicator={false}>
      <View style={s.topbar}>
        <View style={s.brandMark}><Ionicons name="location" size={20} color="#fff" /></View>
        <View style={{ flex: 1 }}>
          <Text style={s.brand}>STREETFIX</Text>
          <Text style={s.tagline}>Your neighbourhood. Your voice.</Text>
        </View>
        <View style={s.live}><View style={s.liveDot} /><Text style={s.liveText}>LIVE COMMUNITY</Text></View>
      </View>

      <Animated.View style={{ opacity: fade, transform: [{ translateY: rise }] }}>
        <ImageBackground source={{ uri: 'https://upload.wikimedia.org/wikipedia/commons/c/ce/Mushin_Market%2C_Lagos-Nigeria.jpg' }} imageStyle={s.heroImage} style={s.hero}>
          <View style={s.heroShade} />
          <View style={s.heroContent}>
            <View style={s.heroPill}><Ionicons name="megaphone-outline" size={13} color="#fff" /><Text style={s.heroPillText}>MAKE YOUR AREA BETTER</Text></View>
            <Text style={s.heroTitle}>See a problem?{ '\n' }Speak up.</Text>
            <Text style={s.heroCopy}>Small reports can spark big changes. Help make your streets safer, cleaner and better for everyone.</Text>
            <Link href="/(tabs)/new-report" asChild>
              <Pressable style={({ pressed }) => [s.heroButton, pressed && { opacity: 0.86, transform: [{ scale: 0.98 }] }]}>
                <Text style={s.heroButtonText}>Report an issue</Text><Ionicons name="arrow-forward" size={18} color="#1457D9" />
              </Pressable>
            </Link>
          </View>
          <Animated.View style={[s.heroOrb, { transform: [{ scale: pulse }] }]}><Ionicons name="location" size={24} color="#1457D9" /></Animated.View>
        </ImageBackground>
      </Animated.View>

      <View style={s.statsRow}>
        <View style={s.statCard}>
          <View style={s.statIcon}><Ionicons name="megaphone-outline" size={19} color="#1457D9" /></View>
          <Text style={s.statNumber}>{count}</Text>
          <Text style={s.statLabel}>Community reports</Text>
        </View>
        <View style={s.statCard}>
          <View style={[s.statIcon, { backgroundColor: '#E7F8F1' }]}><Ionicons name="people-outline" size={19} color="#11966B" /></View>
          <Text style={s.statNumber}>YOU</Text>
          <Text style={s.statLabel}>Can make a difference</Text>
        </View>
      </View>

      <View style={s.sectionHead}>
        <View><Text style={s.kicker}>WHAT NEEDS FIXING?</Text><Text style={s.sectionTitle}>Choose an issue</Text></View>
        <Link href="/(tabs)/new-report" asChild><Pressable><Text style={s.seeAll}>See all <Ionicons name="arrow-forward" size={12} /></Text></Pressable></Link>
      </View>
      <View style={s.categoryGrid}>
        {categories.map((item, index) => (
          <Link href="/(tabs)/new-report" asChild key={item.name}>
            <Pressable style={({ pressed }) => [s.categoryCard, pressed && { opacity: 0.85, transform: [{ scale: 0.97 }] }]}>
              <Image source={{ uri: item.image }} style={s.categoryImage} />
              <View style={s.categoryShade} />
              <View style={s.categoryIcon}><Ionicons name={item.icon} size={19} color="#fff" /></View>
              <Text style={s.categoryName}>{item.name}</Text>
              <Ionicons name="arrow-up-right" size={17} color="#fff" style={s.categoryArrow} />
            </Pressable>
          </Link>
        ))}
      </View>

      <View style={s.howCard}>
        <View style={s.howHeader}><View><Text style={s.kicker}>SIMPLE. LOCAL. POWERFUL.</Text><Text style={s.sectionTitle}>How StreetFix works</Text></View><Ionicons name="footsteps-outline" size={25} color="#1457D9" /></View>
        <View style={s.step}><View style={s.stepNum}><Text style={s.stepNumText}>01</Text></View><View style={s.stepText}><Text style={s.stepTitle}>Spot it</Text><Text style={s.stepCopy}>Notice an issue affecting your neighbourhood.</Text></View></View>
        <View style={s.stepLine} />
        <View style={s.step}><View style={s.stepNum}><Text style={s.stepNumText}>02</Text></View><View style={s.stepText}><Text style={s.stepTitle}>Report it</Text><Text style={s.stepCopy}>Share the details and where it is happening.</Text></View></View>
        <View style={s.stepLine} />
        <View style={s.step}><View style={s.stepNum}><Text style={s.stepNumText}>03</Text></View><View style={s.stepText}><Text style={s.stepTitle}>Track change</Text><Text style={s.stepCopy}>Follow your report and help drive action.</Text></View></View>
      </View>
      <View style={s.footer}><Text style={s.footerText}>BETTER STREETS START WITH US.</Text><Ionicons name="heart" size={13} color="#1457D9" /></View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:'#F4F7FC'},body:{padding:20,paddingBottom:36,gap:20},
  topbar:{flexDirection:'row',alignItems:'center',gap:11,marginBottom:2},brandMark:{width:42,height:42,borderRadius:14,backgroundColor:'#1457D9',alignItems:'center',justifyContent:'center'},brand:{fontSize:15,fontWeight:'900',letterSpacing:2.4,color:'#13233F'},tagline:{fontSize:11,color:'#8290A5',marginTop:2},live:{flexDirection:'row',alignItems:'center',gap:5,backgroundColor:'#E6F8F0',paddingHorizontal:9,paddingVertical:7,borderRadius:20},liveDot:{width:6,height:6,borderRadius:4,backgroundColor:'#18A66E'},liveText:{fontSize:8,fontWeight:'900',letterSpacing:.6,color:'#16845C'},
  hero:{minHeight:330,borderRadius:25,overflow:'hidden',justifyContent:'flex-end',backgroundColor:'#172B49'},heroImage:{borderRadius:25},heroShade:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(8,24,48,0.60)'},heroContent:{padding:23,paddingBottom:26,alignItems:'flex-start'},heroPill:{flexDirection:'row',alignItems:'center',gap:6,borderRadius:30,backgroundColor:'rgba(255,255,255,0.18)',paddingHorizontal:11,paddingVertical:7,marginBottom:17},heroPillText:{color:'#fff',fontSize:9,fontWeight:'900',letterSpacing:1.2},heroTitle:{fontSize:37,lineHeight:41,fontWeight:'900',color:'#fff',letterSpacing:-1},heroCopy:{fontSize:13,lineHeight:20,color:'rgba(255,255,255,0.85)',marginTop:10,maxWidth:290},heroButton:{marginTop:19,backgroundColor:'#fff',paddingHorizontal:17,paddingVertical:13,borderRadius:13,flexDirection:'row',alignItems:'center',gap:13},heroButtonText:{color:'#1457D9',fontWeight:'900',fontSize:13},heroOrb:{position:'absolute',right:20,top:22,width:48,height:48,borderRadius:24,backgroundColor:'#fff',alignItems:'center',justifyContent:'center',borderWidth:4,borderColor:'rgba(255,255,255,0.35)'},
  statsRow:{flexDirection:'row',gap:12},statCard:{flex:1,backgroundColor:'#fff',borderRadius:18,padding:15,borderWidth:1,borderColor:'#E9EEF6'},statIcon:{width:36,height:36,borderRadius:12,backgroundColor:'#EAF1FF',alignItems:'center',justifyContent:'center',marginBottom:11},statNumber:{fontSize:25,fontWeight:'900',color:'#13233F'},statLabel:{fontSize:11,color:'#8491A5',marginTop:3},
  sectionHead:{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-end',marginTop:2},kicker:{fontSize:9,fontWeight:'900',letterSpacing:1.5,color:'#7C8BA3'},sectionTitle:{fontSize:21,fontWeight:'900',color:'#13233F',marginTop:4},seeAll:{fontSize:11,fontWeight:'800',color:'#1457D9',paddingBottom:4},
  categoryGrid:{flexDirection:'row',flexWrap:'wrap',gap:11},categoryCard:{width:'48%',height:132,borderRadius:17,overflow:'hidden',justifyContent:'flex-end',padding:13,backgroundColor:'#21395D'},categoryImage:{...StyleSheet.absoluteFillObject,width:'100%',height:'100%'},categoryShade:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(10,25,48,0.45)'},categoryIcon:{position:'absolute',top:12,left:12,width:32,height:32,borderRadius:11,backgroundColor:'rgba(255,255,255,0.22)',alignItems:'center',justifyContent:'center'},categoryName:{fontSize:15,fontWeight:'900',color:'#fff'},categoryArrow:{position:'absolute',right:12,bottom:12},
  howCard:{backgroundColor:'#fff',borderRadius:20,padding:18,borderWidth:1,borderColor:'#E9EEF6'},howHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:18},step:{flexDirection:'row',alignItems:'center',gap:13},stepNum:{width:38,height:38,borderRadius:13,backgroundColor:'#EAF1FF',alignItems:'center',justifyContent:'center'},stepNumText:{fontSize:11,fontWeight:'900',color:'#1457D9'},stepText:{flex:1},stepTitle:{fontSize:13,fontWeight:'900',color:'#172944'},stepCopy:{fontSize:11,color:'#8290A5',marginTop:3},stepLine:{height:16,width:1,backgroundColor:'#DCE5F2',marginLeft:19,marginVertical:2},footer:{flexDirection:'row',justifyContent:'center',alignItems:'center',gap:7,paddingTop:3},footerText:{fontSize:9,fontWeight:'900',letterSpacing:1.5,color:'#9AA6B8'}
});