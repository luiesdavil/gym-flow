export type AuthMode='login'|'register'|'reset';
export type AuthFields={name:string;email:string;password:string;confirm:string};
export function validateAuth(mode:AuthMode,fields:AuthFields):string|null{
 if(mode==='register'&&!fields.name.trim())return 'Nhập tên hiển thị của bạn.';
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()))return 'Nhập địa chỉ email hợp lệ.';
 if(mode==='reset')return null;
 if(!fields.password)return 'Nhập mật khẩu.';
 if(mode==='register'&&fields.password.length<8)return 'Mật khẩu cần ít nhất 8 ký tự.';
 if(mode==='register'&&fields.password!==fields.confirm)return 'Hai mật khẩu chưa khớp.';
 return null;
}
export function authErrorMessage(error:unknown):string{
 const code=typeof error==='object'&&error!==null&&'code' in error?String(error.code):'';
 switch(code){
 case 'auth/invalid-credential':case 'auth/wrong-password':case 'auth/user-not-found':case 'auth/user-disabled':return 'Email hoặc mật khẩu không đúng. Kiểm tra lại hoặc đặt lại mật khẩu.';
 case 'auth/email-already-in-use':return 'Không thể tạo tài khoản với email này. Hãy đăng nhập hoặc đặt lại mật khẩu.';
 case 'auth/weak-password':case 'auth/password-does-not-meet-requirements':return 'Mật khẩu chưa đạt yêu cầu bảo mật.';
 case 'auth/invalid-email':return 'Địa chỉ email không hợp lệ.';
 case 'auth/network-request-failed':return 'Không kết nối được Firebase. Kiểm tra mạng rồi thử lại.';
 case 'auth/too-many-requests':return 'Bạn thử quá nhiều lần. Vui lòng đợi một lúc rồi thử lại.';
 case 'auth/operation-not-allowed':return 'Phương thức Email/Password chưa được bật trong Firebase.';
 default:return 'Chưa thực hiện được yêu cầu. Vui lòng thử lại sau.';
 }
}
