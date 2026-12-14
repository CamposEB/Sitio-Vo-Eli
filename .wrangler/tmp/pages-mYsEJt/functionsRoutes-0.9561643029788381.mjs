import { onRequestGet as __api_admin_configuracoes_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\configuracoes.js"
import { onRequestPost as __api_admin_configuracoes_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\configuracoes.js"
import { onRequestGet as __api_admin_datas_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\datas.js"
import { onRequestPost as __api_admin_datas_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\datas.js"
import { onRequestGet as __api_admin_fotos_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\fotos.js"
import { onRequestPost as __api_admin_fotos_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\fotos.js"
import { onRequestDelete as __api_admin_historico_js_onRequestDelete } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\historico.js"
import { onRequestGet as __api_admin_historico_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\historico.js"
import { onRequestPost as __api_admin_historico_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\historico.js"
import { onRequestDelete as __api_admin_login_js_onRequestDelete } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\login.js"
import { onRequestGet as __api_admin_login_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\login.js"
import { onRequestPost as __api_admin_login_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\login.js"
import { onRequestDelete as __api_admin_periodos_js_onRequestDelete } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\periodos.js"
import { onRequestGet as __api_admin_periodos_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\periodos.js"
import { onRequestPost as __api_admin_periodos_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\periodos.js"
import { onRequestGet as __api_admin_precos_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\precos.js"
import { onRequestPut as __api_admin_precos_js_onRequestPut } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\precos.js"
import { onRequestGet as __api_admin_reservas_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\reservas.js"
import { onRequestPost as __api_admin_reservas_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\reservas.js"
import { onRequestPut as __api_admin_reservas_js_onRequestPut } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\reservas.js"
import { onRequestPost as __api_admin_senha_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\senha.js"
import { onRequestDelete as __api_admin_usuarios_js_onRequestDelete } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\usuarios.js"
import { onRequestGet as __api_admin_usuarios_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\usuarios.js"
import { onRequestPost as __api_admin_usuarios_js_onRequestPost } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\usuarios.js"
import { onRequestGet as __api_disponibilidade_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\disponibilidade.js"
import { onRequestGet as __api_precos_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\precos.js"
import { onRequestGet as __api_site_js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\site.js"
import { onRequest as __api_admin__middleware_js_onRequest } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\api\\admin\\_middleware.js"
import { onRequestGet as __assets__filename__js_onRequestGet } from "D:\\Projetos\\Sitio-Vo-Eli\\functions\\assets\\[filename].js"

export const routes = [
    {
      routePath: "/api/admin/configuracoes",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_configuracoes_js_onRequestGet],
    },
  {
      routePath: "/api/admin/configuracoes",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_configuracoes_js_onRequestPost],
    },
  {
      routePath: "/api/admin/datas",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_datas_js_onRequestGet],
    },
  {
      routePath: "/api/admin/datas",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_datas_js_onRequestPost],
    },
  {
      routePath: "/api/admin/fotos",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_fotos_js_onRequestGet],
    },
  {
      routePath: "/api/admin/fotos",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_fotos_js_onRequestPost],
    },
  {
      routePath: "/api/admin/historico",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_historico_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/historico",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_historico_js_onRequestGet],
    },
  {
      routePath: "/api/admin/historico",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_historico_js_onRequestPost],
    },
  {
      routePath: "/api/admin/login",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_login_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/login",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_login_js_onRequestGet],
    },
  {
      routePath: "/api/admin/login",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_login_js_onRequestPost],
    },
  {
      routePath: "/api/admin/periodos",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_periodos_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/periodos",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_periodos_js_onRequestGet],
    },
  {
      routePath: "/api/admin/periodos",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_periodos_js_onRequestPost],
    },
  {
      routePath: "/api/admin/precos",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_precos_js_onRequestGet],
    },
  {
      routePath: "/api/admin/precos",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_precos_js_onRequestPut],
    },
  {
      routePath: "/api/admin/reservas",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_reservas_js_onRequestGet],
    },
  {
      routePath: "/api/admin/reservas",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_reservas_js_onRequestPost],
    },
  {
      routePath: "/api/admin/reservas",
      mountPath: "/api/admin",
      method: "PUT",
      middlewares: [],
      modules: [__api_admin_reservas_js_onRequestPut],
    },
  {
      routePath: "/api/admin/senha",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_senha_js_onRequestPost],
    },
  {
      routePath: "/api/admin/usuarios",
      mountPath: "/api/admin",
      method: "DELETE",
      middlewares: [],
      modules: [__api_admin_usuarios_js_onRequestDelete],
    },
  {
      routePath: "/api/admin/usuarios",
      mountPath: "/api/admin",
      method: "GET",
      middlewares: [],
      modules: [__api_admin_usuarios_js_onRequestGet],
    },
  {
      routePath: "/api/admin/usuarios",
      mountPath: "/api/admin",
      method: "POST",
      middlewares: [],
      modules: [__api_admin_usuarios_js_onRequestPost],
    },
  {
      routePath: "/api/disponibilidade",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_disponibilidade_js_onRequestGet],
    },
  {
      routePath: "/api/precos",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_precos_js_onRequestGet],
    },
  {
      routePath: "/api/site",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_site_js_onRequestGet],
    },
  {
      routePath: "/api/admin",
      mountPath: "/api/admin",
      method: "",
      middlewares: [__api_admin__middleware_js_onRequest],
      modules: [],
    },
  {
      routePath: "/assets/:filename",
      mountPath: "/assets",
      method: "GET",
      middlewares: [],
      modules: [__assets__filename__js_onRequestGet],
    },
  ]