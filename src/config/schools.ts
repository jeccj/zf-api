import type { SchoolConfig } from '../zf/types/zf.types.js';

export const schoolConfigs: Record<string, SchoolConfig> = {
  demo: {
    schoolCode: 'demo',
    schoolName: '示例学校',
    baseUrl: 'https://jwxt.example.edu.cn',
    systemType: 'generic_zf',
    loginType: 'password_captcha',
    charset: 'utf-8',
    endpoints: {
      loginPage: '/xtgl/login_slogin.html',
      loginSubmit: '/xtgl/login_slogin.html',
      captcha: '/kaptcha',
      profile: '/xsxxxggl/xsgrxxwh_cxXsgrxx.html',
      schedule: '/kbcx/xskbcx_cxXsKb.html',
      grades: '/cjcx/cjcx_cxXsgrcj.html',
      exams: '/kwgl/kscx_cxXsksxx.html'
    }
  },
  zjut: {
    schoolCode: 'zjut',
    schoolName: '浙江工业大学',
    baseUrl: 'http://www.gdjw.zjut.edu.cn',
    systemType: 'zjut_cas_zf',
    loginType: 'password',
    charset: 'utf-8',
    endpoints: {
      loginPage: '/jwglxt/xtgl/login_slogin.html',
      loginSubmit: '/sso/zfiotlogin',
      schedulePage: '/jwglxt/kbcx/xskbcx_cxXskbcxIndex.html?gnmkdm=N253508',
      profile: '/jwglxt/xsxxxggl/xsgrxxwh_cxXsgrxx.html?gnmkdm=N100801',
      schedule: '/jwglxt/kbcx/xskbcx_cxXsgrkb.html?gnmkdm=N253508',
      grades: '/jwglxt/cjcx/cjcx_cxXsgrcj.html?doType=query&gnmkdm=N305005',
      exams: '/jwglxt/kwgl/kscx_cxXsksxxIndex.html?doType=query&gnmkdm=N358105'
    },
    cas: {
      ssoEntry: '/sso/zfiotlogin',
      loginUrl:
        'https://oauth.zjut.edu.cn/cas/login?service=http%3A%2F%2Fwww.gdjw.zjut.edu.cn%2Fsso%2Fzfiotlogin',
      publicKeyPath: 'v2/getPubKey',
      usernameField: 'username',
      passwordField: 'password'
    }
  }
};

export function getSchoolConfig(schoolCode: string): SchoolConfig | null {
  return schoolConfigs[schoolCode] ?? null;
}
