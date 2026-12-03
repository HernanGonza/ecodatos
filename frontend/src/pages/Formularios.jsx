import { useEffect, useState, useCallback, useMemo, useRef } from "react";
import {
  Box,
  Title,
  SimpleGrid,
  Card,
  Button,
  Group,
  Text,
  Badge,
  Modal,
  PasswordInput,
  ScrollArea,
  Paper,
  Stack,
  Drawer,
  ActionIcon,
  useMantineColorScheme,
  Container,
  ThemeIcon,
  LoadingOverlay,
} from "@mantine/core";
import {
  IconFolder,
  IconFileText,
  IconUsers,
  IconLogout,
  IconPlus,
  IconTable,
  IconChartBar,
  IconPencil,
  IconEye,
  IconCheck,
  IconX,
  IconLock,
  IconUserPlus,
  IconSettingsAutomation,
  IconDownload,
  IconMap2,
  IconUpload,
} from "@tabler/icons-react";
import { alerta, toast } from "../lib/feedback";
import { useNavigate, useMatch } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { useAuth } from "../context/AuthContext";

// Componentes propios
import TablaDinamica from "../components/TablaDinamica";
import Cabecera from "../components/Cabecera";
import Footer from "../components/Footer";
import TituloPanel from "../components/TituloPanel";
import TarjetaEco from "../components/TarjetaEco";
import FormularioDinamico from "../components/FormularioDinamico";
import FormularioUsuario from "../components/FormularioUsuario";
import VisualizacionEstadisticas from "../components/VisualizacionEstadisticas";
import FormularioSolicitud from "../components/FormularioSolicitud";
import MisSolicitudes from "../components/MisSolicitudes";
import TablaSolicitudes from "../components/TablaSolicitudes";
import CrearFormulario from "../components/CrearFormulario";
import SubirAppMovil from "../components/SubirAppMovil";
import classes from "./Formularios.module.css";

// Áreas que solo ve el superadmin (recaudaciones: tabla técnica del sistema de pagos, sin contenido para el resto).
const normalizar = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const esAreaOculta = (area) => normalizar(`${area.key} ${area.nombre}`).includes("recaudaci");

export default function Formularios() {
  const { signOut, user } = useAuth();
  const { colorScheme } = useMantineColorScheme();
  const isDark = colorScheme === "dark";
  const navigate = useNavigate();
  const tablaRef = useRef(null);
  

  // --- LEER URL ---
  const matchNuevoDesdeTabla = useMatch("/formularios/area/:areaKey/tabla/:formSlug/nuevo")
  const matchArea        = useMatch("/formularios/area/:areaKey");
  const matchTabla       = useMatch("/formularios/area/:areaKey/tabla/:formSlug");
  const matchStats       = useMatch("/formularios/area/:areaKey/stats/:formSlug");
  const matchRegistro    = useMatch("/formularios/area/:areaKey/tabla/:formSlug/registro/:recordId");
  const matchRegistroVer = useMatch("/formularios/area/:areaKey/tabla/:formSlug/registro/:recordId/ver");
  const matchNuevo       = useMatch("/formularios/area/:areaKey/nuevo/:formSlug");
  const matchSolicitud   = useMatch("/formularios/solicitud");
  const matchMisSol      = useMatch("/formularios/mis-solicitudes");
  const matchSolAdmin    = useMatch("/formularios/solicitudes-admin");
  const matchCrearModulo = useMatch("/formularios/crear-modulo");
  const matchUsersTabla  = useMatch("/formularios/usuarios/tabla");
  const matchUsersNuevo     = useMatch("/formularios/usuarios/nuevo");
  const matchUsersRegistro    = useMatch("/formularios/usuarios/registro/:recordId");
  const matchUsersRegistroVer = useMatch("/formularios/usuarios/registro/:recordId/ver");
  const [mobileApps, setMobileApps] = useState([]);
  const [subirAppOpen, setSubirAppOpen] = useState(false);


  // Parámetros activos — los matches más específicos tienen prioridad
  const activeAreaKey = matchRegistroVer?.params.areaKey
    || matchRegistro?.params.areaKey
    || matchNuevo?.params.areaKey
    || matchTabla?.params.areaKey
    || matchStats?.params.areaKey
    || matchArea?.params.areaKey;

  const activeFormSlug = matchRegistroVer?.params.formSlug
    || matchRegistro?.params.formSlug
    || matchNuevo?.params.formSlug
    || matchTabla?.params.formSlug
    || matchStats?.params.formSlug;

  // Flags de apertura
  const areaModalOpen              = !!(matchArea || matchTabla || matchStats || matchRegistro || matchRegistroVer || matchNuevo);
  const tableDrawerOpen = !!(matchTabla || matchRegistro || matchRegistroVer || matchNuevoDesdeTabla || matchUsersTabla || matchUsersRegistro || matchUsersRegistroVer)
  const statsDrawerOpen            = !!matchStats;
  const formDrawerOpen = !!(matchRegistro || matchRegistroVer || matchNuevo || matchNuevoDesdeTabla || matchUsersNuevo || matchUsersRegistro || matchUsersRegistroVer)
  const solicitudDrawerOpen        = !!matchSolicitud;
  const misSolicitudesDrawerOpen   = !!matchMisSol;
  const solicitudesAdminDrawerOpen = !!matchSolAdmin;
  const crearModuloDrawerOpen      = !!matchCrearModulo;

  // --- ESTADOS ---
  const [formularios, setFormularios] = useState([]);
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedForm, setSelectedForm] = useState(null);
  const [selectedArea, setSelectedArea] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [displayName, setDisplayName] = useState("");
  

  // --- ESTADOS PASSWORD ---
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPass, setIsUpdatingPass] = useState(false);

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [isFetchingRecord, setIsFetchingRecord] = useState(false);
  const [isReadOnly, setIsReadOnly] = useState(false);

  // --- HELPERS DE NAVEGACIÓN ---
  const closeAll    = useCallback(() => navigate("/formularios"), [navigate]);

  const closeDrawer = useCallback(() => {
    if (matchRegistro || matchRegistroVer) {
      // Desde edición/vista en tabla → volver a la tabla
      const p = matchRegistro?.params || matchRegistroVer?.params;
      navigate(`/formularios/area/${p.areaKey}/tabla/${p.formSlug}`);
    } else if (matchNuevo) {
      // Desde nuevo en modal → volver al modal del área
      navigate(`/formularios/area/${matchNuevo.params.areaKey}`);
    } else if (matchTabla) {
      navigate(`/formularios/area/${matchTabla.params.areaKey}`);
    } else if (matchStats) {
      navigate(`/formularios/area/${matchStats.params.areaKey}`);
    } else if (matchUsersRegistro || matchUsersRegistroVer) {
      // Editar/ver usuario desde tabla → volver a la tabla
      navigate("/formularios/usuarios/tabla");
    } else if (matchUsersNuevo) {
      // Nuevo usuario desde card → volver al inicio (no a la tabla)
      navigate("/formularios");
    } 
     else if (matchNuevoDesdeTabla) {
  navigate(`/formularios/area/${matchNuevoDesdeTabla.params.areaKey}/tabla/${matchNuevoDesdeTabla.params.formSlug}`)
}
    else if (matchUsersTabla) {
      navigate("/formularios");
    } 
    else {
      navigate("/formularios");
    }
  }, [navigate, matchRegistro, matchRegistroVer, matchNuevo, matchNuevoDesdeTabla, matchTabla, matchStats, matchUsersNuevo, matchUsersTabla, matchUsersRegistro, matchUsersRegistroVer]);

  // --- TRANSICIÓN CUSTOM PARA DRAWERS ---
  const drawerTransition = {
    transition: "scale-x",
    duration: 400,
    timingFunction: "cubic-bezier(.08,.52,.52,1)",
  };

  // --- LÓGICA DE VALIDACIÓN DE PASSWORD ---
  const passChecks = {
    length: newPassword.length >= 8,
    upper: /[A-Z]/.test(newPassword),
    number: /[0-9]/.test(newPassword),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(newPassword),
    match: newPassword === confirmPassword && newPassword.length > 0,
  };
  const isPassValid = Object.values(passChecks).every(Boolean);

 const fetchMobileApps = useCallback(async () => {
  try {
    const { data, error } = await supabase
      .from('mobile_apps')
      .select('*')
      .eq('activo', true)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error al cargar apps móviles:', error);
      return;
    }

    setMobileApps(data || []);
  } catch (err) {
    console.error('Error fetching mobile apps:', err);
  }
}, []);   // ← vacío está bien

  // Una sola app (EcoAlerta) para todas las áreas: tomamos la versión activa más reciente.
  const appMovilActual = mobileApps[0] || null;
  const appMovilUrl = appMovilActual
    ? supabase.storage.from("apks").getPublicUrl(appMovilActual.apk_path).data.publicUrl
    : null;

  // --- LÓGICA DE DATOS ---
  const fetchData = useCallback(async () => {
    try {
      if (!user) return;

      const {
        data: { user: freshUser },
      } = await supabase.auth.getUser();

      if (freshUser) {
        setDisplayName(
          freshUser.user_metadata?.full_name || freshUser.email?.split("@")[0],
        );

        const metadata = freshUser.user_metadata || {};

        if (
          metadata.password_changed === false ||
          metadata.needs_password_update === true
        ) {
          setShowPasswordModal(true);
        }
      }

      // 1. Obtener Rol
      const { data: roleRes } = await supabase
        .from("usuarios_rol")
        .select(`roles!rol_id ( key )`)
        .eq("user_id", user.id)
        .maybeSingle();

      const finalRole = roleRes?.roles?.key || "usuario";
      setUserRole(finalRole);

      // 2. Cargar Áreas y Formularios
      const isPrivileged = finalRole === "superadmin" || finalRole === "admin";

if (isPrivileged) {
  const [areasRes, formsRes] = await Promise.all([
    supabase.from("areas").select("*").eq("activo", true).order("nombre"),
    supabase
      .from("formularios")
      .select("*")
      .eq("activo", true)
      .order("nombre"),
  ]);
  setAreas(areasRes.data || []);
  setFormularios(
    formsRes.data?.map((f) => ({ ...f, es_editor: true })) || [],
  );
} else {
  const { data: assignedForms, error: assignedError } = await supabase
    .from("usuarios_formularios")
    .select(`
      es_editor,
      formularios!formulario_id (
        *,
        areas!area_id (*)
      )
    `)
    .eq("user_id", user.id);

  if (!assignedError && assignedForms) {
    const forms = assignedForms
      .filter((f) => f.formularios?.activo)
      .map((f) => ({
        ...f.formularios,
        es_editor: f.es_editor,
      }));

    setFormularios(forms);

    const uniqueAreas = [];
    const areaIds = new Set();
    forms.forEach((f) => {
      if (f.areas && !areaIds.has(f.areas.id)) {
        areaIds.add(f.areas.id);
        uniqueAreas.push(f.areas);
      }
    });
    setAreas(uniqueAreas);
  }
}

// ←←← Mover aquí: cargar apps SIEMPRE
await fetchMobileApps();
    } catch (err) {
      console.error("Falla carga de datos:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formsByArea = useMemo(() => {
    return formularios.reduce((acc, form) => {
      if (!acc[form.area_id]) acc[form.area_id] = [];
      acc[form.area_id].push(form);
      return acc;
    }, {});
  }, [formularios]);

  // --- SINCRONIZAR selectedArea, selectedForm y selectedRecord desde URL al recargar ---
  useEffect(() => {
    if (loading) return;

    if (activeAreaKey && areas.length > 0) {
      const area = areas.find((a) => a.key === activeAreaKey);
      if (area) setSelectedArea({ ...area, forms: formsByArea[area.id] || [] });
    }

    if (activeFormSlug && formularios.length > 0) {
      const form = formularios.find((f) => f.slug === activeFormSlug);
      if (form) setSelectedForm(form);
    }

    // Usuarios — setear selectedForm para todas las rutas de usuario
    // Se hace antes del fetch del registro para que el render nunca lea .slug sobre null
    if (matchUsersRegistroVer || matchUsersRegistro || matchUsersNuevo || matchUsersTabla) {
      if (!selectedForm) {
        setSelectedForm({ id: "users", slug: "users", nombre: "Gestión de Usuarios", es_editor: true });
      }
    }

    // Recuperar registro desde URL al recargar
    const recordId = matchRegistroVer?.params.recordId
      || matchRegistro?.params.recordId
      || matchUsersRegistroVer?.params.recordId
      || matchUsersRegistro?.params.recordId;

    // readOnly = true si la URL termina en /ver
    const urlIsReadOnly = !!(matchRegistroVer || matchUsersRegistroVer);

    if (recordId && !selectedRecord) {
      const fetchRecord = async () => {
        setIsFetchingRecord(true);
        if (matchRegistro || matchRegistroVer) {
          const form = formularios.find((f) => f.slug === activeFormSlug);
          if (!form) return;
          const { data } = await supabase.from(form.slug).select("*").eq("id", recordId).maybeSingle();
          if (data) {
            setSelectedRecord(data);
            setIsReadOnly(urlIsReadOnly || !form.es_editor);
          }
        } else if (matchUsersRegistro || matchUsersRegistroVer) {
          // Llamar a users-list y filtrar por ID para obtener el objeto
          // con la misma estructura que usa FormularioUsuario:
          // { id, full_name→nombre_completo, email, rol_key, rol_id }
          const { data: { session } } = await supabase.auth.getSession();
          if (!session) return;
          const { data: usersList } = await supabase.functions.invoke("users-list", {
            method: "GET",
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          const found = Array.isArray(usersList)
            ? usersList.find((u) => u.id === recordId)
            : null;
          if (found) {
            // Fetch rol por separado (users-list no lo incluye)
            const { data: rolRow } = await supabase
              .from("usuarios_rol")
              .select("rol_id, roles(id, key, nombre)")
              .eq("user_id", recordId)
              .maybeSingle();

            setSelectedRecord({
              ...found,
              // FormularioUsuario espera nombre_completo
              nombre_completo: found.nombre_completo || found.full_name || "",
              // FormularioUsuario busca por rol_key o rol_id
              rol_id:  rolRow?.rol_id ?? found.rol_id ?? null,
              rol_key: rolRow?.roles?.key ?? found.rol_key ?? null,
            });
            setIsReadOnly(urlIsReadOnly);
          }
        }
        setIsFetchingRecord(false);
      };
      fetchRecord();
    }
    if (matchNuevoDesdeTabla && formularios.length > 0) {
  const form = formularios.find(f => f.slug === matchNuevoDesdeTabla.params.formSlug)
  if (form) {
    setSelectedForm(form)
    setSelectedRecord(null)
    setIsReadOnly(false)
  }
}
  }, [loading, activeAreaKey, activeFormSlug, areas, formularios, formsByArea,
      matchUsersTabla, matchUsersNuevo, matchUsersRegistro, matchUsersRegistroVer,
      matchRegistro, matchRegistroVer, matchNuevoDesdeTabla, selectedRecord, fetchMobileApps]);

  // --- HANDLERS UI ---
  const handleNewFromTable = (form) => {
  setSelectedForm(form)
  setSelectedRecord(null)
  setIsReadOnly(false)
  const area = areas.find((a) => a.id === form.area_id)
  if (!area) return
  navigate(`/formularios/area/${area.key}/tabla/${form.slug}/nuevo`)
}

  const handleOpenArea = (areaId) => {
    const areaObj = areas.find((a) => a.id === areaId);
    setSelectedArea({ ...areaObj, forms: formsByArea[areaId] });
    navigate(`/formularios/area/${areaObj.key}`);
  };

  const handleOpenTable = (form) => {
    setSelectedForm(form);
    if (form.slug === "users") {
      navigate("/formularios/usuarios/tabla");
    } else {
      const area = areas.find((a) => a.id === form.area_id);
      if (area) navigate(`/formularios/area/${area.key}/tabla/${form.slug}`);
    }
  };

  const handleOpenForm = (form, record = null, readOnly = false) => {
    setSelectedForm(form);
    setSelectedRecord(record);
    setIsReadOnly(readOnly);
    if (form.slug === "users") {
      if (record) {
        const base = `/formularios/usuarios/registro/${record.id}`;
        navigate(readOnly ? `${base}/ver` : base);
      } else {
        navigate("/formularios/usuarios/nuevo");
      }
    } else {
      const area = areas.find((a) => a.id === form.area_id);
      if (!area) return;
      if (record) {
        const base = `/formularios/area/${area.key}/tabla/${form.slug}/registro/${record.id}`;
        navigate(readOnly ? `${base}/ver` : base);
      } else {
        navigate(`/formularios/area/${area.key}/nuevo/${form.slug}`);
      }
    }
  };

  const handleOpenStats = (form) => {
    setSelectedForm(form);
    const area = areas.find((a) => a.id === form.area_id);
    if (area) navigate(`/formularios/area/${area.key}/stats/${form.slug}`);
  };

  const handleUpdatePassword = async () => {
    if (!isPassValid) return;

    setIsUpdatingPass(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
      data: {
        password_changed: true,
        needs_password_update: false,
      },
    });

    if (error) {
      alerta("No se pudo actualizar", error.message, "error");
    } else {
      toast.ok("Contraseña actualizada correctamente");
      setShowPasswordModal(false);
    }
    setIsUpdatingPass(false);
  };

  // Componente interno para mostrar los requisitos
  const Requirement = ({ met, label }) => (
    <Group gap={8} mb={4}>
      <ThemeIcon color={met ? "verde.6" : "gray.5"} size={14} radius="xl">
        {met ? <IconCheck size={10} /> : <IconX size={10} />}
      </ThemeIcon>
      <Text size="xs" c={met ? "verde.6" : "dimmed"} fw={met ? 700 : 400}>
        {label}
      </Text>
    </Group>
  );

  if (loading) return null;

  return (
    <Box className={classes.pagina}>
      <Cabecera nombre={displayName} rol={userRole} onSalir={signOut} />

      <main className={classes.principal}>
        <div className={classes.saludo}>
          <h1>Hola, {displayName}</h1>
          <p>Panel de gestión · Observatorio Ambiental de Misiones</p>
        </div>

        <ul className={classes.grilla}>
          {userRole === "superadmin" && (
            <TarjetaEco
              delay={0}
              icono={<IconUsers stroke={1.5} />}
              titulo="Usuarios"
              descripcion="Control de accesos y perfiles."
              acciones={
                <>
                  <Button
                    size="xs"
                    radius="xl"
                    onClick={() =>
                      handleOpenForm({ id: "users", slug: "users", nombre: "Nuevo Usuario", es_editor: true })
                    }
                  >
                    Crear
                  </Button>
                  <Button
                    size="xs"
                    radius="xl"
                    variant="outline"
                    onClick={() =>
                      handleOpenTable({ id: "users", nombre: "Gestión de Usuarios", slug: "users", es_editor: true })
                    }
                  >
                    Tabla
                  </Button>
                  <Button
                    size="xs"
                    radius="xl"
                    variant="default"
                    onClick={() => navigate("/formularios/solicitudes-admin")}
                  >
                    Solicitudes
                  </Button>
                </>
              }
            />
          )}

          {/* TARJETA PARA CREACIÓN DE MÓDULOS */}
          {userRole === "superadmin" && (
            <TarjetaEco
              delay={1}
              icono={<IconSettingsAutomation stroke={1.5} />}
              titulo="Estructura y tablas"
              descripcion="Configura nuevos módulos y genera tablas automáticas en la base de datos."
              acciones={
                <Button size="xs" radius="xl" fullWidth onClick={() => navigate("/formularios/crear-modulo")}>
                  Configurar nuevo módulo
                </Button>
              }
            />
          )}

          {(userRole === "admin" || userRole === "adminArea") && (
            <TarjetaEco
              delay={1}
              icono={<IconUserPlus stroke={1.5} />}
              titulo="Solicitar accesos"
              descripcion="Pedí accesos para usuarios de tu área."
              acciones={
                <>
                  <Button size="xs" radius="xl" onClick={() => navigate("/formularios/solicitud")}>
                    Nueva
                  </Button>
                  <Button size="xs" radius="xl" variant="outline" onClick={() => navigate("/formularios/mis-solicitudes")}>
                    Mis solicitudes
                  </Button>
                </>
              }
            />
          )}

          {/* TARJETA VISOR DE MAPAS — solo superadmin */}
          {userRole === "superadmin" && (
          <TarjetaEco
            delay={2}
            icono={<IconMap2 stroke={1.5} />}
            titulo="Visor de mapas"
            descripcion="Visualizá los datos georeferenciados del observatorio en el mapa interactivo."
            acciones={
              <Button size="xs" radius="xl" fullWidth onClick={() => navigate("/formularios/mapa")}>
                Abrir visor
              </Button>
            }
          />
          )}

          {/* TARJETA ÚNICA DE APP MÓVIL — siempre visible, con o sin versión publicada */}
          <TarjetaEco
            delay={3}
            icono={<IconDownload stroke={1.5} />}
            titulo={appMovilActual?.nombre || "App móvil"}
            insignias={
              appMovilActual?.version ? (
                <Badge variant="light" radius="xl" size="sm">v{appMovilActual.version}</Badge>
              ) : null
            }
            descripcion={
              appMovilActual
                ? appMovilActual.descripcion ||
                  "App para cargar reportes de campo desde el celular, sin conexión."
                : "Acá vas a poder descargar la aplicación móvil apenas publiquemos una versión."
            }
            acciones={
              <>
                <Button
                  size="xs"
                  radius="xl"
                  fullWidth
                  leftSection={<IconDownload size={16} />}
                  disabled={!appMovilActual}
                  onClick={() => appMovilUrl && window.open(appMovilUrl, "_blank")}
                >
                  {appMovilActual ? "Descargar APK" : "Todavía no disponible"}
                </Button>
                {userRole === "superadmin" && (
                  <Button
                    size="xs"
                    radius="xl"
                    variant="outline"
                    fullWidth
                    leftSection={<IconUpload size={16} />}
                    onClick={() => setSubirAppOpen(true)}
                  >
                    Subir nueva versión
                  </Button>
                )}
              </>
            }
          />

          {areas.filter((area) => !esAreaOculta(area) || userRole === "superadmin").map((area, i) => {
            const formsDeEstaArea = formsByArea[area.id] || [];
            const tienePermisoEdicion = formsDeEstaArea.some((f) => f.es_editor);

            return (
              <TarjetaEco
                key={area.id}
                delay={4 + i}
                onClick={() => handleOpenArea(area.id)}
                icono={tienePermisoEdicion ? <IconPencil stroke={1.5} /> : <IconEye stroke={1.5} />}
                titulo={area.nombre}
                descripcion={
                  tienePermisoEdicion ? "Gestión y edición de registros." : "Consulta de datos vinculados."
                }
                insignias={
                  <>
                    <Badge variant="light" radius="xl" size="sm">
                      {formsDeEstaArea.length} {formsDeEstaArea.length === 1 ? "formulario" : "formularios"}
                    </Badge>
                    {!tienePermisoEdicion && (
                      <Badge variant="outline" color="gray" radius="xl" size="xs">
                        Solo lectura
                      </Badge>
                    )}
                  </>
                }
              />
            );
          })}
        </ul>
      </main>

      <Footer />

      {/* MODAL DE AREA */}
      <Modal
        opened={areaModalOpen}
        onClose={closeAll}
        size="900px"
        padding="xl"
        lockScroll={false}
        title={
          <TituloPanel
            icono={<IconFolder size={20} stroke={1.7} />}
            titulo={selectedArea?.nombre}
            subtitulo={`${selectedArea?.forms?.length ?? 0} formularios disponibles`}
          />
        }
        radius="xl"
        centered
        overlayProps={{ backgroundOpacity: 0.45, blur: 4 }}
      >
        <p className={classes.etiquetaSeccion}>Formularios</p>
        <Stack gap="sm">
          {selectedArea?.forms?.map((form) => (
            <div key={form.id} className={classes.filaForm}>
              <div className={classes.filaIdent}>
                <span className={classes.filaIcono}>
                  <IconFileText size={18} stroke={1.7} />
                </span>
                <Box style={{ minWidth: 0 }}>
                  <div className={classes.filaNombre}>{form.nombre}</div>
                  <div className={classes.filaMeta}>
                    <span>Tabla: {form.slug}</span>
                    {!form.es_editor && (
                      <Badge size="xs" variant="outline" color="gray" radius="xl">
                        Solo lectura
                      </Badge>
                    )}
                  </div>
                </Box>
              </div>

              <div className={classes.filaAcciones}>
                {form.es_editor && (
                  <Button
                    size="xs"
                    radius="xl"
                    leftSection={<IconPlus size={14} />}
                    onClick={() => handleOpenForm(form)}
                  >
                    Nuevo
                  </Button>
                )}
                <Button
                  size="xs"
                  radius="xl"
                  variant="outline"
                  leftSection={<IconTable size={14} />}
                  onClick={() => handleOpenTable(form)}
                >
                  Tabla
                </Button>
                {form.es_editor && (
                  <Button
                    size="xs"
                    radius="xl"
                    variant="light"
                    leftSection={<IconChartBar size={14} />}
                    onClick={() => handleOpenStats(form)}
                  >
                    Estadísticas
                  </Button>
                )}
              </div>
            </div>
          ))}
        </Stack>
      </Modal>

      {/* DRAWERS */}
      <Drawer
        opened={statsDrawerOpen}
        onClose={closeDrawer}
        size="100%"
        position="right"
        lockScroll={false}
        transitionProps={{ duration: 250, transition: "slide-left" }}
        title={
          <TituloPanel icono={<IconChartBar size={20} stroke={1.7} />} titulo="Estadísticas" subtitulo={selectedForm?.nombre} />
        }
      >
        <ScrollArea h="calc(100vh - 80px)">
          <Box p="md">
            {statsDrawerOpen && (
              <VisualizacionEstadisticas formulario={selectedForm} />
            )}
          </Box>
        </ScrollArea>
      </Drawer>

      <Drawer
  opened={tableDrawerOpen}
  onClose={closeDrawer}
  size="100%"
  position="right"
  lockScroll={false}
  trapFocus={false}
  transitionProps={drawerTransition}
  className={classes.drawerCustom}
  title={
    <TituloPanel icono={<IconTable size={20} stroke={1.7} />} titulo={selectedForm?.nombre} subtitulo="Tabla de registros" />
  }
  padding={0}
>
  <Box h="100%" bg="var(--background)">
    <TablaDinamica
      ref={tablaRef}  // ← AGREGAR ESTO
      formulario={selectedForm}
      onEdit={(rec) => handleOpenForm(selectedForm, rec, false)}
      onView={(rec) => handleOpenForm(selectedForm, rec, true)}
      onNew={() => handleNewFromTable(selectedForm)}
    />
  </Box>
</Drawer>

      <Drawer
        opened={formDrawerOpen}
        onClose={closeDrawer}
        size="xl"
        position="right"
        lockScroll={false}
        trapFocus={false}
        transitionProps={drawerTransition}
        title={
          <TituloPanel
            icono={<IconFileText size={20} stroke={1.7} />}
            titulo={isReadOnly ? "Vista detallada" : selectedRecord ? "Edición de registro" : "Alta de registro"}
            subtitulo={selectedForm?.nombre}
          />
        }
      >
        <ScrollArea h="calc(100vh - 80px)" p={0}>
          {isFetchingRecord ? (
            <Box style={{ position: "relative", height: "calc(100vh - 80px)" }}>
              <LoadingOverlay visible={true} overlayProps={{ blur: 0, backgroundOpacity: 0 }} />
            </Box>
          ) : selectedForm?.slug === "users" ? (
            <FormularioUsuario
              selectedRecord={selectedRecord}
              isReadOnly={isReadOnly}
              onSuccess={() => {
                closeDrawer();
                fetchData();
              }}
            />
          ) : (
            <FormularioDinamico
  slug={selectedForm?.slug}
  initialData={selectedRecord}
  readOnly={isReadOnly}
  onSuccess={() => {
  closeDrawer();
  setTimeout(() => {
    if (tablaRef.current?.refresh) {
      tablaRef.current.refresh();
    }
  }, 300);
}}
/>
          )}
        </ScrollArea>
      </Drawer>

      {/* DRAWER NUEVA SOLICITUD (admin/adminArea) */}
      <Drawer
        opened={solicitudDrawerOpen}
        onClose={closeAll}
        size="xl"
        position="right"
        lockScroll={false}
        transitionProps={drawerTransition}
        title={
          <TituloPanel icono={<IconUserPlus size={20} stroke={1.7} />} titulo="Solicitar acceso" />
        }
      >
        <ScrollArea h="calc(100vh - 80px)" p={0}>
          <FormularioSolicitud
            userRole={userRole}
            onSuccess={closeAll}
          />
        </ScrollArea>
      </Drawer>

      {/* DRAWER MIS SOLICITUDES (admin/adminArea) */}
      <Drawer
        opened={misSolicitudesDrawerOpen}
        onClose={closeAll}
        size="100%"
        position="right"
        lockScroll={false}
        transitionProps={drawerTransition}
        title={
          <TituloPanel icono={<IconUserPlus size={20} stroke={1.7} />} titulo="Mis solicitudes" />
        }
        padding={0}
      >
        <Box h="100%" bg="var(--background)">
          {misSolicitudesDrawerOpen && <MisSolicitudes userRole={userRole} />}
        </Box>
      </Drawer>

      {/* DRAWER SOLICITUDES PENDIENTES (superadmin) */}
      <Drawer
        opened={solicitudesAdminDrawerOpen}
        onClose={closeAll}
        size="100%"
        position="right"
        lockScroll={false}
        transitionProps={drawerTransition}
        title={
          <TituloPanel icono={<IconUsers size={20} stroke={1.7} />} titulo="Solicitudes de acceso" />
        }
        padding={0}
      >
        <Box h="100%" bg="var(--background)">
          {solicitudesAdminDrawerOpen && <TablaSolicitudes />}
        </Box>
      </Drawer>

      {/* MODAL CAMBIO DE PASSWORD OBLIGATORIO */}
      <Modal
        opened={showPasswordModal}
        onClose={() => {}}
        withCloseButton={false}
        closeOnClickOutside={false}
        centered
        radius="lg"
        lockScroll={false}
        overlayProps={{ backgroundOpacity: 0.6, blur: 6 }}
        title={
          <TituloPanel icono={<IconLock size={20} stroke={1.7} />} titulo="Actualización obligatoria" subtitulo="Creá una contraseña segura para continuar" />
        }
      >
        <Stack p="xs">
          <Text size="sm" fw={500} mb="xs">
            Por motivos de seguridad, debe crear una contraseña segura antes de
            acceder al panel.
          </Text>

          <PasswordInput
            label="NUEVA CONTRASEÑA"
            placeholder="••••••••"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            leftSection={<IconLock size={16} />}
          />

          <PasswordInput
            label="CONFIRMAR CONTRASEÑA"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            leftSection={<IconLock size={16} />}
            error={
              !passChecks.match && confirmPassword.length > 0
                ? "Las contraseñas no coinciden"
                : null
            }
          />

          <Paper
            withBorder
            p="sm"
            radius="md"
            mt="xs"
            bg="var(--background)"
          >
            <Text size="xs" fw={700} c="dimmed" mb={8} lts="0.5px">
              Requisitos de seguridad
            </Text>
            <Requirement met={passChecks.length} label="Mínimo 8 caracteres" />
            <Requirement
              met={passChecks.upper}
              label="Al menos una mayúscula"
            />
            <Requirement met={passChecks.number} label="Al menos un número" />
            <Requirement
              met={passChecks.special}
              label="Un carácter especial (!@#$)"
            />
            <Requirement
              met={passChecks.match}
              label="Ambas contraseñas coinciden"
            />
          </Paper>

          <Button
            fullWidth
            size="md"
            radius="xl"
            loading={isUpdatingPass}
            onClick={handleUpdatePassword}
            mt="md"
            disabled={!isPassValid}
          >
            Actualizar y entrar
          </Button>
        </Stack>
      </Modal>

      {/* DRAWER PARA CREACIÓN DE MÓDULOS Y TABLAS (Solo Superadmin) */}
      <Drawer
        opened={crearModuloDrawerOpen}
        onClose={closeAll}
        size="xl"
        position="right"
        lockScroll={false}
        transitionProps={drawerTransition}
        title={
          <TituloPanel icono={<IconSettingsAutomation size={20} stroke={1.7} />} titulo="Configurar nuevo módulo" />
        }
      >
        <ScrollArea h="calc(100vh - 80px)" p={0}>
          {crearModuloDrawerOpen && (
            <CrearFormulario
              onSuccess={() => {
                closeAll();
                fetchData();
              }}
            />
          )}
        </ScrollArea>
      </Drawer>

      {/* MODAL SUBIR NUEVA VERSIÓN DE LA APP MÓVIL (Solo Superadmin) */}
      {userRole === "superadmin" && (
        <SubirAppMovil
          opened={subirAppOpen}
          onClose={() => setSubirAppOpen(false)}
          appActual={appMovilActual}
          onSuccess={() => {
            setSubirAppOpen(false);
            fetchMobileApps();
          }}
        />
      )}
    </Box>
  );
}
