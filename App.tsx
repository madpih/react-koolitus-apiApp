import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TextInput, Button, Alert } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';

// API baas-URL, kuhu tehakse kõik päringud
const API_URL = 'https://blog.hk.tlu.ee';

// TypeScripti interface, mis kirjeldab postituse struktuuri
// See aitab TypeScriptil kontrollida, et kasutame õigeid välju
interface Post {
  id: number;
  title: string;
  body: string;
  firstName: string;  // Autori eesnimi
  lastName: string;   // Autori perenimi
}

function AppContent() {
  // JWT autentimistoken, mida kasutatakse API päringute autentimiseks
  // Kui token on tühi, siis kasutaja ei ole sisse logitud
  const [token, setToken] = useState('');

  // Massiiv API-st saadud postitustest
  const [posts, setPosts] = useState<Post[]>([]);

  // Ühine vormi objekt, mis hoiab kõiki sisestatud väärtusi
  // Kasutatakse nii sisselogimiseks kui ka registreerimiseks
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '' });

  // Boolean, mis määrab, kas näidatakse registreerimis- või sisselogimisvaadet
  const [isRegistering, setIsRegistering] = useState(false);

  // useEffect hook, mis käivitub iga kord, kui token muutub
  // Kui kasutaja logib sisse ja saab tokeni, laaditakse automaatselt postitused
  useEffect(() => {
    if (token) axios.get(`${API_URL}/posts`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => setPosts(res.data.posts))
      .catch(() => Alert.alert('Viga', 'Postituste laadimine ebaõnnestus'));
  }, [token]);

  // Ühtne funktsioon nii sisselogimise kui ka registreerimise jaoks
  // Kontrollime isRegistering state'i, et teha õige API päringu
  const handleAuth = async () => {
    try {
      if (isRegistering) {
        // Registreerimine: loome uue kasutaja API-sse
        await axios.post(`${API_URL}/users`, form);
        Alert.alert('Edukas', 'Kasutaja loodud!');
        // Peale edukat registreerimist lülitame tagasi sisselogimisvaatele
        setIsRegistering(false);
      } else {
        // Sisselogimine: saadame emaili ja parooli API-sse
        const res = await axios.post(`${API_URL}/login`, form);
        // Salvestame saadud tokeni, mis käivitab postituste laadimise
        setToken(res.data.token);
      }
    } catch {
      // Kui tuleb viga (vale parool, email juba olemas jne), näitame Alerti
      Alert.alert('Viga', isRegistering ? 'Kasutaja loomine ebaõnnestus' : 'Sisselogimine ebaõnnestus');
    }
  };

  // Kui kasutajal ei ole tokenit (pole sisse logitud), näitame sisselogimis- või registreerimisvaadet
  if (!token) {
    return (
      // SafeAreaView tagab, et sisu ei lähe ekraani ohtlike alade (notch, status bar) alla
      <SafeAreaView style={{ flex: 1, padding: 20, justifyContent: 'center' }}>
        {/* Pealkiri muutub vastavalt sellele, kas kasutaja registreerib või logib sisse */}
        <Text style={{ fontSize: 24, marginBottom: 20 }}>{isRegistering ? 'Registreerimine' : 'Sisselogimine'}</Text>

        {/* Eesnime ja perenime väljad kuvatakse ainult registreerimisel */}
        {isRegistering && (
          <>
            <TextInput
              placeholder="Eesnimi"
              value={form.firstName}
              onChangeText={value => setForm({...form, firstName: value})}
              style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
            />
            <TextInput
              placeholder="Perenimi"
              value={form.lastName}
              onChangeText={value => setForm({...form, lastName: value})}
              style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
            />
          </>
        )}

        {/* Email ja parool on vajalikud nii sisselogimiseks kui registreerimiseks */}
        <TextInput
          placeholder="Email"
          value={form.email}
          onChangeText={value => setForm({...form, email: value})}
          autoCapitalize="none"  // Väldi automaatset suurtähestamist emaili sisestamisel
          style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
        />
        <TextInput
          placeholder="Parool"
          value={form.password}
          onChangeText={value => setForm({...form, password: value})}
          secureTextEntry  // Peida parool tärnidega
          style={{ borderWidth: 1, padding: 10, marginBottom: 10 }}
        />

        {/* Nupp, mis käivitab kas registreerimise või sisselogimise */}
        <Button
          title={isRegistering ? 'Loo kasutaja' : 'Logi sisse'}
          onPress={handleAuth}
        />

        {/* Link, millega saab vahetada registreerimis- ja sisselogimisvaate vahel */}
        <Text
          style={{ marginTop: 20, color: 'blue', textAlign: 'center' }}
          onPress={() => setIsRegistering(!isRegistering)}
        >
          {isRegistering ? 'Tagasi sisselogimisse' : 'Loo uus kasutaja'}
        </Text>
      </SafeAreaView>
    );
  }

  // Kui kasutajal on token (on sisse logitud), näitame postituste nimekirja
  return (
    <SafeAreaView style={{ flex: 1, padding: 20 }}>
      {/* Väljalogimise nupp, mis tühjendab tokeni, postitused ja vormi */}
      <Button
        title="Logi välja"
        onPress={() => {
          setToken('');
          setPosts([]);
          setForm({ email: '', password: '', firstName: '', lastName: '' });
        }}
      />

      <Text style={{ fontSize: 24, marginVertical: 20 }}>Postitused</Text>

      {/* FlatList renderdab postituste nimekirja efektiivselt (virtualiseerib) */}
      <FlatList
        data={posts}
        keyExtractor={item => item.id.toString()}  // Unikaalne võti iga postituse jaoks
        renderItem={({ item }) => (
          // Iga postitus renderdatakse eraldi kastina
          <View style={{ padding: 10, borderWidth: 1, marginBottom: 10 }}>
            <Text style={{ fontWeight: 'bold' }}>{item.title}</Text>
            <Text>{item.body}</Text>
            <Text style={{ fontSize: 12, color: 'gray' }}>Autor: {item.firstName} {item.lastName}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

// Põhikomponent, mis mähib kogu rakenduse SafeAreaProvider'isse
// See on vajalik react-native-safe-area-context teegi toimimiseks
export default function App() {
  return (
    <SafeAreaProvider>
      <AppContent />
    </SafeAreaProvider>
  );
}
