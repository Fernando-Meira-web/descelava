import React, { useCallback, useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  UIManager,
  View
} from 'react-native';

import Toast from 'react-native-toast-message';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Header from '../../app/header';

// Habilita LayoutAnimation para Android para animações de layout suaves
if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --- Constantes da API (centralizadas e de fácil acesso) ---
const API_CONFIG = {
  BASE_URL: 'https://apps.vmhub.vmtecnologia.io/vmlav/api/externa/v1',
  CNPJ: '51556881000162',
  HEADERS: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
    'x-api-key': 'eb6d9b65-a4f5-419b-899b-7864d12d6ddf',
    'User-Agent': 'VMLavApp/1.0',
  },
};

// Dados mockados para teste quando a API não estiver disponível
const MOCK_DATA = {
  unidades: [
    { id: 1, nome: 'Lavanderia Central' },
    { id: 2, nome: 'Lavanderia Express' },
    { id: 3, nome: 'Lavanderia Premium' },
  ],
  maquinas: [
    { id: 1, nome: 'Lavadora 1', idLavanderia: 1, tipo: 'LAVAGEM', estado: 'situacaoMaquina.operacional' },
    { id: 2, nome: 'Lavadora 2', idLavanderia: 1, tipo: 'LAVAGEM', estado: 'situacaoMaquina.operacional' },
    { id: 3, nome: 'Lavadora 3', idLavanderia: 1, tipo: 'LAVAGEM', estado: 'situacaoMaquina.operacional' },
    { id: 4, nome: 'Secadora 1', idLavanderia: 1, tipo: 'SECAGEM', estado: 'situacaoMaquina.operacional' },
    { id: 5, nome: 'Secadora 2', idLavanderia: 1, tipo: 'SECAGEM', estado: 'situacaoMaquina.operacional' },
    { id: 6, nome: 'Lavadora 1', idLavanderia: 2, tipo: 'LAVAGEM', estado: 'situacaoMaquina.operacional' },
    { id: 7, nome: 'Secadora 1', idLavanderia: 2, tipo: 'SECAGEM', estado: 'situacaoMaquina.operacional' },
  ],
};

// --- Tipagens (para garantir segurança de tipo e clareza) ---
type Unidade = {
  readonly id: number;
  readonly nome: string;
};

type Maquina = {
  readonly id: number;
  readonly nome: string;
  readonly idLavanderia: number | null;
  readonly tipo: string;
  readonly estado: string | null;
};

// --- Componente de Carregamento (Splash Screen com Skeletons) ---
const SkeletonCard: React.FC = () => (
  <View style={skeletonStyles.skeletonCard}>
    <View style={skeletonStyles.skeletonHeader} />
    <View style={skeletonStyles.skeletonLine} />
    <View style={skeletonStyles.skeletonLine} />
  </View>
);

const skeletonStyles = StyleSheet.create({
  skeletonCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
    width: 320,
    alignSelf: 'center',
    shadowColor: '#2ea9e1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  skeletonHeader: {
    height: 24,
    width: '65%',
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    marginBottom: 16,
  },
  skeletonLine: {
    height: 16,
    width: '90%',
    backgroundColor: '#e2e8f0',
    borderRadius: 6,
    marginBottom: 10,
  },
});

const LoadingSplash: React.FC = () => (
  <View style={loadingStyles.container}>
    <View style={loadingStyles.iconContainer}>
      <MaterialCommunityIcons name="washing-machine" size={48} color="#2ea9e1" />
    </View>
    <Text style={loadingStyles.title}>Carregando Lavanderias</Text>
    <Text style={loadingStyles.subtitle}>Preparando sua experiência...</Text>
    <View style={{ marginTop: 40 }}>
      <SkeletonCard />
      <SkeletonCard />
    </View>
  </View>
);

const loadingStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
  },
  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
  },
});

// --- Componente de Estado Vazio (quando não há dados para exibir) ---
type EmptyStateProps = {
  onRefresh: () => void;
};

const EmptyState: React.FC<EmptyStateProps> = ({ onRefresh }) => (
  <View style={styles.emptyContainer}>
    <View style={styles.emptyIconContainer}>
      <MaterialCommunityIcons name="cloud-off-outline" size={48} color="#94a3b8" />
    </View>
    <Text style={styles.emptyTitle}>Nenhuma lavanderia encontrada</Text>
    <Text style={styles.emptyText}>
      Parece que não há lavanderias disponíveis no momento.
    </Text>
    <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
      <MaterialCommunityIcons name="refresh" size={20} color="#ffffff" />
      <Text style={styles.refreshButtonText}>Tentar Novamente</Text>
    </TouchableOpacity>
  </View>
);

// --- Componente de Card de Unidade (para cada lavanderia) ---
type UnitCardProps = {
  unit: Unidade;
  machines: readonly Maquina[];
};

const SCREEN_WIDTH = Dimensions.get('window').width;
const CARD_MARGIN = 16;
const CARD_WIDTH = SCREEN_WIDTH - CARD_MARGIN * 2;

const UnitCard: React.FC<UnitCardProps> = ({ unit, machines }) => {
  const machinesInUnit = machines.filter((machine) => machine.idLavanderia === unit.id);
  const washers = machinesInUnit.filter((m) => m.tipo === 'LAVAGEM');
  const dryers = machinesInUnit.filter((m) => m.tipo === 'SECAGEM');

  const washersAvailable = washers.filter((m) => m.estado === 'situacaoMaquina.operacional').length;
  const dryersAvailable = dryers.filter((m) => m.estado === 'situacaoMaquina.operacional').length;

  const totalAvailable = washersAvailable + dryersAvailable;

  return (
    <View style={styles.cardContainer}>
      <View style={styles.cardHeader}>
        <View style={styles.unitInfo}>
          <Text style={styles.unitName}>
            {unit.nome
              .replace(/^desce lava\s*/i, '')
              .replace(/\d+$/, '')
              .replace(/\b\w/g, (char) => char.toUpperCase())
              .trim()
              .replace(/\s+/g, ' ')}
          </Text>
          <View style={styles.statusBadge}>
            <View style={[styles.statusDot, { backgroundColor: totalAvailable > 0 ? '#10b981' : '#ef4444' }]} />
            <Text style={styles.statusText}>
              {totalAvailable > 0 ? `${totalAvailable} disponível${totalAvailable > 1 ? 's' : ''}` : 'Indisponível'}
            </Text>
          </View>
        </View>
      </View>
      
      <View style={styles.machinesContent}>
        <View style={styles.machineSection}>
          <View style={[styles.machineIcon, { backgroundColor: washersAvailable > 0 ? '#10b981' : '#f87171' }]}>
            <MaterialCommunityIcons name="washing-machine" size={24} color="#ffffff" />
          </View>
          <Text style={styles.machineLabel}>Lavadoras</Text>
          <Text style={[styles.machineNumber, { color: washersAvailable > 0 ? '#10b981' : '#ef4444' }]}>
            {washersAvailable}
          </Text>
        </View>
        
        <View style={styles.divider} />
        
        <View style={styles.machineSection}>
          <View style={[styles.machineIcon, { backgroundColor: dryersAvailable > 0 ? '#10b981' : '#f87171' }]}>
            <MaterialCommunityIcons name="tumble-dryer" size={24} color="#ffffff" />
          </View>
          <Text style={styles.machineLabel}>Secadoras</Text>
          <Text style={[styles.machineNumber, { color: dryersAvailable > 0 ? '#10b981' : '#ef4444' }]}>
            {dryersAvailable}
          </Text>
        </View>
      </View>
      
      {washers.length + dryers.length === 0 && (
        <View style={styles.noMachinesContainer}>
          <Text style={styles.noMachinesText}>Nenhuma máquina cadastrada</Text>
        </View>
      )}
    </View>
  );
};



// --- Componente Principal da Tela (Onde tudo se junta) ---
export default function MachinesScreen() {
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [maquinas, setMaquinas] = useState<Maquina[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(30);

  const fetchData = useCallback(async () => {
    try {
      if (!isRefreshing) setIsLoading(true);
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      
      // Função auxiliar para fazer requisições com retry
      const makeRequest = async (url: string, retryCount = 0): Promise<Response> => {
        try {
          const fetchOptions = {
            method: 'GET',
            headers: {
              ...API_CONFIG.HEADERS,
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache',
            },
          };

          const response = await fetch(url, fetchOptions);
          
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          
          return response;
        } catch (error) {
          if (retryCount < 2) {
            console.log(`Tentativa ${retryCount + 1} falhou, tentando novamente...`);
            await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
            return makeRequest(url, retryCount + 1);
          }
          throw error;
        }
      };

      // Fazer as requisições com retry
      const [unitsResponse, machinesResponse] = await Promise.all([
        makeRequest(`${API_CONFIG.BASE_URL}/lavanderias?CNPJ=${API_CONFIG.CNPJ}&pagina=0&quantidade=100`),
        makeRequest(`${API_CONFIG.BASE_URL}/maquinas?CNPJ=${API_CONFIG.CNPJ}&pagina=0&quantidade=1000`),
      ]);

      const unitsData: unknown = await unitsResponse.json();
      const machinesData: unknown = await machinesResponse.json();
      
      setUnidades(Array.isArray(unitsData) ? (unitsData as Unidade[]) : []);
      setMaquinas(Array.isArray(machinesData) ? (machinesData as Maquina[]) : []);
    } catch (error) {
      console.error('Erro na requisição:', error);
      
      let errorMessage = 'Não foi possível carregar os dados.';
      let useMockData = false;
      
      if (error instanceof Error) {
        if (error.message.includes('Network request failed')) {
          errorMessage = 'Erro de conexão. Verifique sua internet.';
          useMockData = true;
        } else if (error.message.includes('CORS')) {
          errorMessage = 'Erro de configuração do servidor. Usando dados de exemplo.';
          useMockData = true;
        } else if (error.message.includes('HTTP 403')) {
          errorMessage = 'Acesso negado. Verifique a chave da API.';
        } else if (error.message.includes('HTTP 404')) {
          errorMessage = 'API não encontrada.';
        } else if (error.message.includes('HTTP 500')) {
          errorMessage = 'Erro interno do servidor.';
        } else {
          errorMessage = error.message;
          useMockData = true;
        }
      }

      // Usar dados mockados se for erro de CORS ou rede
      if (useMockData) {
        console.log('Usando dados mockados devido ao erro:', errorMessage);
        setUnidades(MOCK_DATA.unidades as Unidade[]);
        setMaquinas(MOCK_DATA.maquinas as Maquina[]);
        
        Toast.show({
          type: 'info',
          text1: 'Modo Offline',
          text2: 'Exibindo dados de exemplo.',
          position: 'bottom',
          visibilityTime: 3000,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Falha na conexão!',
          text2: errorMessage,
          position: 'bottom',
          visibilityTime: 4000,
        });
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [isRefreshing]);

  useEffect(() => { fetchData(); }, []);

  // Atualização automática a cada 30 segundos + cronômetro
  useEffect(() => {
    setSecondsLeft(30);
    const interval = setInterval(() => {
      fetchData();
      setSecondsLeft(30);
    }, 30000);
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 30));
    }, 1000);
    return () => {
      clearInterval(interval);
      clearInterval(timer);
    };
  }, [fetchData]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchData();
    setSecondsLeft(30);
  };

  // Estilo dinâmico para o cronômetro





  const hiddenLaundryNames: readonly string[] = ['desce lava colibris'];
  
  // Função para verificar se uma unidade tem máquinas ativas
  const hasActiveMachines = (unidade: Unidade) => {
    const machinesInUnit = maquinas.filter((machine) => machine.idLavanderia === unidade.id);
    return machinesInUnit.some((m) => m.estado === 'situacaoMaquina.operacional');
  };
  
  // Filtrar unidades visíveis e com máquinas ativas
  const visibleUnits = unidades
    .filter((unidade) => !hiddenLaundryNames.includes(unidade.nome.trim().toLowerCase()))
    .filter(hasActiveMachines);

  if (isLoading && !isRefreshing) {
    return <LoadingSplash />;
  }

  return (
    <View style={styles.safeArea}>
      <Header useCustomLogo={true} />
      <View style={styles.container}>


        <FlatList
          data={visibleUnits}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshing={isRefreshing}
          onRefresh={handleRefresh}
          ListEmptyComponent={<EmptyState onRefresh={handleRefresh} />}
          renderItem={({ item: unidade }) => (
            <UnitCard unit={unidade} machines={maquinas} />
          )}
          showsVerticalScrollIndicator={false}
        />

        {/* Floating Action Button para refresh */}
        <View style={styles.fabContainer}>
          <Pressable
            style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
            onPress={handleRefresh}
          >
            <MaterialCommunityIcons name="refresh" size={24} color="#ffffff" />
          </Pressable>
        </View>

        <Toast />
      </View>
    </View>
  );
}

// --- Estilos da Tela (organizados e com variáveis de cor para clareza) ---
const styles = StyleSheet.create({
  // Container principal
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  
  // Lista
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  
  // Cards
  cardContainer: {
    marginBottom: 16,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    shadowColor: '#2ea9e1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  cardHeader: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  unitInfo: {
    alignItems: 'center',
  },
  unitName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#64748b',
  },
  
  // Conteúdo das máquinas
  machinesContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  machineSection: {
    flex: 1,
    alignItems: 'center',
  },
  machineIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  machineLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: '#64748b',
    marginBottom: 4,
    textAlign: 'center',
  },
  machineNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1e293b',
    textAlign: 'center',
  },
  divider: {
    width: 1,
    height: 50,
    backgroundColor: '#e2e8f0',
    marginHorizontal: 20,
  },
  
  // Sem máquinas
  noMachinesContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  noMachinesText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    fontStyle: 'italic',
  },
  
  // Estado vazio
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    marginTop: 60,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1e293b',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  refreshButton: {
    flexDirection: 'row',
    backgroundColor: '#2ea9e1',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#2ea9e1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  refreshButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  
  // FAB
  fabContainer: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    zIndex: 10,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2ea9e1',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#2ea9e1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  fabPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.95 }],
  },
  
  // Cronômetro circular
  timerCircle: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerProgress: {
    position: 'absolute',
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 3,
    borderColor: 'transparent',
    borderTopColor: '#2ea9e1',
    borderRightColor: '#2ea9e1',
  },
});