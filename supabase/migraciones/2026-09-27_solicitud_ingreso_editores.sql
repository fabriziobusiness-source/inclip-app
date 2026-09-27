-- ═══════════════════════════════════════════════════════════════════════════
--  MIGRACIÓN · 27 de septiembre de 2026
--  Solicitud de ingreso de editores: el formulario de campaña en /unete
--
--  Qué agrega:
--    · la tabla `solicitudes_ingreso`, con todas las respuestas del formulario
--    · la función `enviar_solicitud_ingreso`, que con una sola llamada llena
--      el perfil, la ficha de editor y el portafolio, y guarda la solicitud
--
--  Cómo correrlo:
--    Supabase → SQL Editor → New query → pega ESTE archivo → Run.
--    Es seguro correrlo más de una vez: no borra nada.
--
--  ⚠️ NO corras schema.sql completo para aplicar esto. Su primer bloque
--  borra todas las tablas y todos los datos.
--
--  Orden de despliegue: primero esta migración, después la app. Si la app
--  nueva sale antes, el formulario falla al enviar porque la función todavía
--  no existe.
-- ═══════════════════════════════════════════════════════════════════════════

-- ── Tabla ─────────────────────────────────────────────────────────────────
-- Una solicitud por editor. Lo que tiene columna propia en el perfil
-- (nombre, ciudad, WhatsApp, modalidades...) se guarda en el perfil; esto
-- guarda el resto: experiencia, quién edita, equipo, internet, precios
-- esperados. Lo ve el admin al aprobar, y sirve para saber en qué rango real
-- se mueve el precio por clip en Bolivia.
create table if not exists public.solicitudes_ingreso (
  perfil_id            uuid primary key references public.editores(perfil_id) on delete cascade,
  -- Cada opción se guarda por su valor corto, no por su texto. El texto
  -- vive en src/pages/unete/preguntas.js y se puede reescribir sin romper
  -- las respuestas que ya llegaron.
  respuestas           jsonb not null default '{}'::jsonb,
  -- De qué anuncio vino (utm_source, utm_campaign...). Sin esto no hay forma
  -- de saber qué campaña trae editores y cuál solo gasta.
  origen               jsonb not null default '{}'::jsonb,
  precio_clip_esperado numeric(12,2),
  precio_clip_minimo   numeric(12,2),
  quiere_prueba        boolean not null default false,
  acepta_whatsapp      boolean not null default false,
  creado_en            timestamptz not null default now(),
  actualizado_en       timestamptz not null default now()
);

alter table public.solicitudes_ingreso enable row level security;

-- La leen el propio editor y el admin. Nadie la escribe directo: solo la
-- función de abajo, que valida antes de guardar.
drop policy if exists solicitudes_ingreso_select on public.solicitudes_ingreso;
create policy solicitudes_ingreso_select on public.solicitudes_ingreso
  for select to authenticated
  using (perfil_id = auth.uid() or public.es_admin());


-- ── Función ───────────────────────────────────────────────────────────────
-- La llama el formulario justo después de crear la cuenta. Hace en una sola
-- transacción todo lo que antes eran tres pantallas: si algo falla, no queda
-- un perfil a medias.
--
-- La cuenta llega con rol `editor` desde el trigger de registro. Si la
-- persona ya tenía una cuenta sin rol, la convierte en editor. Si ya era
-- emprendedor o admin, se niega: un correo, un rol.
create or replace function public.enviar_solicitud_ingreso(
  p_nombre       text,
  p_whatsapp     text,
  p_ciudad       text,
  p_redes        text,
  p_modalidades  public.modalidad[],
  p_especialidad text,
  p_herramientas text,
  p_capacidad    int,
  p_portafolio   text[],
  p_foto_url     text,
  p_respuestas   jsonb
)
returns void
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_uid       uuid := auth.uid();
  v_rol       public.rol_usuario;
  v_existe    boolean;
  v_nombre    text := left(btrim(coalesce(p_nombre, '')), 60);
  v_whatsapp  text := regexp_replace(coalesce(p_whatsapp, ''), '[^0-9+]', '', 'g');
  v_ciudad    text := nullif(left(btrim(coalesce(p_ciudad, '')), 60), '');
  v_redes     text := nullif(left(btrim(coalesce(p_redes, '')), 60), '');
  v_modalidades public.modalidad[];
  v_links     text[];
  v_link      text;
  v_orden     int;
  v_precio    numeric(12,2);
  v_minimo    numeric(12,2);
begin
  if v_uid is null then
    raise exception 'Necesitas iniciar sesión.';
  end if;

  if p_respuestas is null or jsonb_typeof(p_respuestas) <> 'object' then
    raise exception 'Faltan las respuestas del formulario.';
  end if;
  -- El formulario completo pesa unos pocos KB. Algo mucho más grande no
  -- vino del formulario.
  if pg_column_size(p_respuestas) > 32000 then
    raise exception 'Las respuestas son demasiado largas.';
  end if;

  select rol into v_rol from public.perfiles where id = v_uid;
  v_existe := found;

  if v_rol in ('cliente', 'admin') then
    raise exception 'Este correo ya tiene una cuenta de %. Para postular como editor usa otro correo.',
      case when v_rol = 'cliente' then 'emprendedor' else 'admin' end;
  end if;

  -- ── Validaciones. El navegador ya las hizo, pero el navegador es de quien
  --    lo abre: aquí se vuelven a hacer.
  if char_length(v_nombre) < 2 then
    raise exception 'Escribe tu nombre.';
  end if;

  -- Por ahora la campaña es solo Bolivia: celular de 8 dígitos que empieza
  -- con 6 o 7, con el +591 adelante.
  if v_whatsapp !~ '^\+591[67][0-9]{7}$' then
    raise exception 'Tu WhatsApp tiene que ser un celular de Bolivia: 8 dígitos que empiezan con 6 o 7.';
  end if;

  select array_agg(distinct m) into v_modalidades
    from unnest(coalesce(p_modalidades, '{}'::public.modalidad[])) as t(m);
  if v_modalidades is null then
    raise exception 'Elige al menos una modalidad de trabajo.';
  end if;

  select array_agg(l order by n) into v_links
    from (
      select btrim(x) as l, n
        from unnest(coalesce(p_portafolio, '{}'::text[])) with ordinality as t(x, n)
       where btrim(x) ~* '^https?://[^[:space:]/]+\.[^[:space:]]+$'
         and char_length(btrim(x)) <= 500
       order by n
       limit 3
    ) s;
  if v_links is null then
    raise exception 'Pega al menos un link de tu trabajo.';
  end if;

  v_precio := case when (p_respuestas->>'precio_clip') ~ '^[0-9]{1,6}([.][0-9]{1,2})?$'
                   then (p_respuestas->>'precio_clip')::numeric end;
  v_minimo := case when (p_respuestas->>'precio_minimo') ~ '^[0-9]{1,6}([.][0-9]{1,2})?$'
                   then (p_respuestas->>'precio_minimo')::numeric end;

  -- ── Perfil ─────────────────────────────────────────────────────────────
  -- Cuentas creadas antes de una reconstrucción del esquema pueden no tener
  -- perfil. Se recompone aquí en vez de fallar.
  if not v_existe then
    insert into public.perfiles (id) values (v_uid) on conflict (id) do nothing;
  end if;

  update public.perfiles set
    rol          = 'editor',
    nombre       = v_nombre,
    pais         = 'Bolivia',
    ciudad       = coalesce(v_ciudad, ciudad),
    handle_redes = coalesce(v_redes, handle_redes),
    foto_url     = coalesce(nullif(btrim(coalesce(p_foto_url, '')), ''), foto_url)
  where id = v_uid;

  -- ── Ficha de editor ────────────────────────────────────────────────────
  insert into public.editores (perfil_id) values (v_uid) on conflict (perfil_id) do nothing;

  update public.editores set
    whatsapp          = v_whatsapp,
    modalidades       = v_modalidades,
    especialidad      = coalesce(nullif(left(btrim(coalesce(p_especialidad, '')), 40), ''), especialidad),
    herramientas_ia   = coalesce(nullif(left(btrim(coalesce(p_herramientas, '')), 200), ''), herramientas_ia),
    link_portafolio   = v_links[1],
    capacidad_semanal = least(greatest(coalesce(p_capacidad, capacidad_semanal), 1), 50),
    -- Mandó portafolio: pasa a la cola de "Por aprobar" del admin. Nunca
    -- se retrocede un estado que el admin ya decidió.
    estado = case when estado = 'pendiente' then 'en_revision'::public.estado_editor else estado end
  where perfil_id = v_uid;

  -- ── Portafolio ─────────────────────────────────────────────────────────
  -- Un link que ya estaba no se duplica si la persona reenvía el formulario.
  select coalesce(max(orden), -1) into v_orden from public.portafolio where editor_id = v_uid;

  foreach v_link in array v_links loop
    continue when exists (
      select 1 from public.portafolio where editor_id = v_uid and url_externa = v_link
    );
    v_orden := v_orden + 1;
    insert into public.portafolio (editor_id, titulo, url_externa, plataforma, orden)
    values (
      v_uid,
      case
        when v_link ~* '(youtube\.com|youtu\.be)' then 'Trabajo en YouTube'
        when v_link ~* 'tiktok\.com'              then 'Trabajo en TikTok'
        when v_link ~* 'instagram\.com'           then 'Trabajo en Instagram'
        when v_link ~* 'drive\.google\.com'       then 'Carpeta de trabajos'
        else 'Trabajo destacado'
      end,
      v_link,
      (case
        when v_link ~* '(youtube\.com|youtu\.be)' then 'youtube'
        when v_link ~* 'tiktok\.com'              then 'tiktok'
        when v_link ~* 'instagram\.com'           then 'instagram'
        when v_link ~* 'drive\.google\.com'       then 'drive'
        else 'otro'
      end)::public.plataforma_portafolio,
      v_orden
    );
  end loop;

  -- ── Solicitud ─────────────────────────────────────────────────────────
  insert into public.solicitudes_ingreso as pe
    (perfil_id, respuestas, origen, precio_clip_esperado, precio_clip_minimo, quiere_prueba, acepta_whatsapp)
  values (
    v_uid,
    p_respuestas - 'origen',
    case when jsonb_typeof(p_respuestas->'origen') = 'object' then p_respuestas->'origen' else '{}'::jsonb end,
    v_precio,
    v_minimo,
    coalesce(p_respuestas->>'prueba', '') = 'si',
    coalesce(p_respuestas->>'permiso_whatsapp', '') = 'si'
  )
  on conflict (perfil_id) do update set
    respuestas           = excluded.respuestas,
    -- Si reenvía desde un link sin campaña, no se pierde de dónde vino.
    origen               = case when excluded.origen = '{}'::jsonb then pe.origen else excluded.origen end,
    precio_clip_esperado = excluded.precio_clip_esperado,
    precio_clip_minimo   = excluded.precio_clip_minimo,
    quiere_prueba        = excluded.quiere_prueba,
    acepta_whatsapp      = excluded.acepta_whatsapp,
    actualizado_en       = now();
end $$;

revoke all on function public.enviar_solicitud_ingreso(
  text, text, text, text, public.modalidad[], text, text, int, text[], text, jsonb
) from public, anon;
grant execute on function public.enviar_solicitud_ingreso(
  text, text, text, text, public.modalidad[], text, text, int, text[], text, jsonb
) to authenticated;
