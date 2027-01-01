import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import { color, font, radius } from '../../theme';
import { catalogImageUrl } from './api';

// Sin foto, cargando o con error se muestra la inicial
export function ProductImage({ path, name, height = 96 }: { path?: string; name: string; height?: number }) {
  // Se guarda la ruta, no un booleano: así otra imagen vuelve a intentarse
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState('');
  const show = !!path && failed !== path;
  return (
    <View style={{ height, borderRadius: radius.control, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {!show || loaded !== path ? <Text style={{ fontSize: font.title, color: color.muted }}>{name[0]?.toUpperCase()}</Text> : null}
      {show ? (
        <Image source={{ uri: catalogImageUrl(path) }} accessibilityIgnoresInvertColors resizeMode="contain"
          onLoad={() => setLoaded(path)} onError={() => setFailed(path)}
          style={{ position: 'absolute', top: 8, left: 8, right: 8, bottom: 8, width: undefined, height: undefined }} />
      ) : null}
    </View>
  );
}
