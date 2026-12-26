(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},t={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},n=1e3,r=1001,i=1002,a=1003,o=1004,s=1005,c=1006,l=1007,u=1008,d=1009,f=1014,p=1015,m=1016,h=1020,g=1023,_=1026,v=1027,y=2300,b=2301,x=2302,S=2400,C=2401,w=2402,T=3e3,E=3001,D=3200,O=3201,k=`srgb`,A=`srgb-linear`,j=`display-p3`,ee=`display-p3-linear`,M=`linear`,te=`srgb`,N=`rec709`,ne=7680,P=35044,re=1035,ie=2e3,ae=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let e=n.indexOf(t);e!==-1&&n.splice(e,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let t=0,r=n.length;t<r;t++)n[t].call(this,e);e.target=null}}},F=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),oe=1234567,se=Math.PI/180,ce=180/Math.PI;function le(){let e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0,r=Math.random()*4294967295|0;return(F[e&255]+F[e>>8&255]+F[e>>16&255]+F[e>>24&255]+`-`+F[t&255]+F[t>>8&255]+`-`+F[t>>16&15|64]+F[t>>24&255]+`-`+F[n&63|128]+F[n>>8&255]+`-`+F[n>>16&255]+F[n>>24&255]+F[r&255]+F[r>>8&255]+F[r>>16&255]+F[r>>24&255]).toLowerCase()}function I(e,t,n){return Math.max(t,Math.min(n,e))}function ue(e,t){return(e%t+t)%t}function de(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function fe(e,t,n){return e===t?0:(n-e)/(t-e)}function pe(e,t,n){return(1-n)*e+n*t}function me(e,t,n,r){return pe(e,t,1-Math.exp(-n*r))}function L(e,t=1){return t-Math.abs(ue(e,t*2)-t)}function he(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function ge(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function R(e,t){return e+Math.floor(Math.random()*(t-e+1))}function z(e,t){return e+Math.random()*(t-e)}function B(e){return e*(.5-Math.random())}function V(e){e!==void 0&&(oe=e);let t=oe+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function _e(e){return e*se}function ve(e){return e*ce}function ye(e){return!(e&e-1)&&e!==0}function be(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function xe(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function Se(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:console.warn(`THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Ce(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return e/4294967295;case Uint16Array:return e/65535;case Uint8Array:return e/255;case Int32Array:return Math.max(e/2147483647,-1);case Int16Array:return Math.max(e/32767,-1);case Int8Array:return Math.max(e/127,-1);default:throw Error(`Invalid component type.`)}}function H(e,t){switch(t.constructor){case Float32Array:return e;case Uint32Array:return Math.round(e*4294967295);case Uint16Array:return Math.round(e*65535);case Uint8Array:return Math.round(e*255);case Int32Array:return Math.round(e*2147483647);case Int16Array:return Math.round(e*32767);case Int8Array:return Math.round(e*127);default:throw Error(`Invalid component type.`)}}var we={DEG2RAD:se,RAD2DEG:ce,generateUUID:le,clamp:I,euclideanModulo:ue,mapLinear:de,inverseLerp:fe,lerp:pe,damp:me,pingpong:L,smoothstep:he,smootherstep:ge,randInt:R,randFloat:z,randFloatSpread:B,seededRandom:V,degToRad:_e,radToDeg:ve,isPowerOfTwo:ye,ceilPowerOfTwo:be,floorPowerOfTwo:xe,setQuaternionFromProperEuler:Se,normalize:H,denormalize:Ce},U=class e{constructor(t=0,n=0){e.prototype.isVector2=!0,this.x=t,this.y=n}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(I(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},W=class e{constructor(t,n,r,i,a,o,s,c,l){e.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(Te.makeScale(e,t)),this}rotate(e){return this.premultiply(Te.makeRotation(-e)),this}translate(e,t){return this.premultiply(Te.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Te=new W;function Ee(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function De(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function Oe(){let e=De(`canvas`);return e.style.display=`block`,e}var ke={};function Ae(e){e in ke||(ke[e]=!0,console.warn(e))}var je=new W().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Me=new W().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Ne={[A]:{transfer:M,primaries:N,toReference:e=>e,fromReference:e=>e},[k]:{transfer:te,primaries:N,toReference:e=>e.convertSRGBToLinear(),fromReference:e=>e.convertLinearToSRGB()},[ee]:{transfer:M,primaries:`p3`,toReference:e=>e.applyMatrix3(Me),fromReference:e=>e.applyMatrix3(je)},[j]:{transfer:te,primaries:`p3`,toReference:e=>e.convertSRGBToLinear().applyMatrix3(Me),fromReference:e=>e.applyMatrix3(je).convertLinearToSRGB()}},Pe=new Set([A,ee]),G={enabled:!0,_workingColorSpace:A,get legacyMode(){return console.warn(`THREE.ColorManagement: .legacyMode=false renamed to .enabled=true in r150.`),!this.enabled},set legacyMode(e){console.warn(`THREE.ColorManagement: .legacyMode=false renamed to .enabled=true in r150.`),this.enabled=!e},get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(e){if(!Pe.has(e))throw Error(`Unsupported working color space, "${e}".`);this._workingColorSpace=e},convert:function(e,t,n){if(this.enabled===!1||t===n||!t||!n)return e;let r=Ne[t].toReference,i=Ne[n].fromReference;return i(r(e))},fromWorkingColorSpace:function(e,t){return this.convert(e,this._workingColorSpace,t)},toWorkingColorSpace:function(e,t){return this.convert(e,t,this._workingColorSpace)},getPrimaries:function(e){return Ne[e].primaries},getTransfer:function(e){return e===``?M:Ne[e].transfer}};function Fe(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Ie(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Le,Re=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{Le===void 0&&(Le=De(`canvas`)),Le.width=e.width,Le.height=e.height;let n=Le.getContext(`2d`);e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=Le}return t.width>2048||t.height>2048?(console.warn(`THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons`,e),t.toDataURL(`image/jpeg`,.6)):t.toDataURL(`image/png`)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=De(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Fe(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Fe(t[e]/255)*255):t[e]=Fe(t[e]);return{data:t,width:e.width,height:e.height}}return console.warn(`THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},ze=0,Be=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:ze++}),this.uuid=le(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ve(r[t].image)):e.push(Ve(r[t]))}else e=Ve(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ve(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Re.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(console.warn(`THREE.Texture: Unable to serialize Texture.`),{})}var He=0,Ue=class e extends ae{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,i=r,a=r,o=c,s=u,l=g,f=d,p=e.DEFAULT_ANISOTROPY,m=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:He++}),this.uuid=le(),this.name=``,this.source=new Be(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=i,this.wrapT=a,this.magFilter=o,this.minFilter=s,this.anisotropy=p,this.format=l,this.internalFormat=null,this.type=f,this.offset=new U(0,0),this.repeat=new U(1,1),this.center=new U(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new W,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof m==`string`?this.colorSpace=m:(Ae(`THREE.Texture: Property .encoding has been replaced by .colorSpace.`),this.colorSpace=m===3001?k:``),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case n:e.x-=Math.floor(e.x);break;case r:e.x=e.x<0?0:1;break;case i:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case n:e.y-=Math.floor(e.y);break;case r:e.y=e.y<0?0:1;break;case i:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Ae(`THREE.Texture: Property .encoding has been replaced by .colorSpace.`),this.colorSpace===`srgb`?E:T}set encoding(e){Ae(`THREE.Texture: Property .encoding has been replaced by .colorSpace.`),this.colorSpace=e===3001?k:``}};Ue.DEFAULT_IMAGE=null,Ue.DEFAULT_MAPPING=300,Ue.DEFAULT_ANISOTROPY=1;var We=class e{constructor(t=0,n=0,r=0,i=1){e.prototype.isVector4=!0,this.x=t,this.y=n,this.z=r,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ge=class extends ae{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new We(0,0,e,t),this.scissorTest=!1,this.viewport=new We(0,0,e,t);let r={width:e,height:t,depth:1};n.encoding!==void 0&&(Ae(`THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace.`),n.colorSpace=n.encoding===3001?k:``),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:c,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Ue(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){(this.width!==e||this.height!==t||this.depth!==n)&&(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new Be(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:`dispose`})}},Ke=class extends Ge{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},qe=class extends Ue{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Je=class extends Ue{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=a,this.minFilter=a,this.wrapR=r,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Ye=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(o===0){e[t+0]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u;return}if(o===1){e[t+0]=d,e[t+1]=f,e[t+2]=p,e[t+3]=m;return}if(u!==m||s!==d||c!==f||l!==p){let e=1-o,t=s*d+c*f+l*p+u*m,n=t>=0?1:-1,r=1-t*t;if(r>2**-52){let i=Math.sqrt(r),a=Math.atan2(i,t*n);e=Math.sin(e*a)/i,o=Math.sin(o*a)/i}let i=o*n;if(s=s*e+d*i,c=c*e+f*i,l=l*e+p*i,u=u*e+m*i,e===1-o){let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:console.warn(`THREE.Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t!==!1&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<2**-52?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(I(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,i=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+i*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=i,this;let s=1-o*o;if(s<=2**-52){let e=1-t;return this._w=e*a+t*this._w,this._x=e*n+t*this._x,this._y=e*r+t*this._y,this._z=e*i+t*this._z,this.normalize(),this._onChangeCallback(),this}let c=Math.sqrt(s),l=Math.atan2(c,o),u=Math.sin((1-t)*l)/c,d=Math.sin(t*l)/c;return this._w=a*u+this._w*d,this._x=n*u+this._x*d,this._y=r*u+this._y*d,this._z=i*u+this._z*d,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),r=2*Math.PI*Math.random(),i=2*Math.PI*Math.random();return this.set(t*Math.cos(r),n*Math.sin(i),n*Math.cos(i),t*Math.sin(r))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},K=class e{constructor(t=0,n=0,r=0){e.prototype.isVector3=!0,this.x=t,this.y=n,this.z=r}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ze.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ze.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Xe.copy(this).projectOnVector(e),this.sub(Xe)}reflect(e){return this.sub(Xe.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(I(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=(Math.random()-.5)*2,t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Xe=new K,Ze=new Ye,Qe=class{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(et.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(et.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=et.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,et):et.fromBufferAttribute(r,t),et.applyMatrix4(e.matrixWorld),this.expandByPoint(et);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),tt.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),tt.copy(e.boundingBox)),tt.applyMatrix4(e.matrixWorld),this.union(tt)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,et),et.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(ct),lt.subVectors(this.max,ct),nt.subVectors(e.a,ct),rt.subVectors(e.b,ct),it.subVectors(e.c,ct),at.subVectors(rt,nt),ot.subVectors(it,rt),st.subVectors(nt,it);let t=[0,-at.z,at.y,0,-ot.z,ot.y,0,-st.z,st.y,at.z,0,-at.x,ot.z,0,-ot.x,st.z,0,-st.x,-at.y,at.x,0,-ot.y,ot.x,0,-st.y,st.x,0];return!ft(t,nt,rt,it,lt)||(t=[1,0,0,0,1,0,0,0,1],!ft(t,nt,rt,it,lt))?!1:(ut.crossVectors(at,ot),t=[ut.x,ut.y,ut.z],ft(t,nt,rt,it,lt))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,et).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(et).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:($e[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),$e[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),$e[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),$e[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),$e[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),$e[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),$e[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),$e[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints($e),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},$e=[new K,new K,new K,new K,new K,new K,new K,new K],et=new K,tt=new Qe,nt=new K,rt=new K,it=new K,at=new K,ot=new K,st=new K,ct=new K,lt=new K,ut=new K,dt=new K;function ft(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){dt.fromArray(e,a);let o=i.x*Math.abs(dt.x)+i.y*Math.abs(dt.y)+i.z*Math.abs(dt.z),s=t.dot(dt),c=n.dot(dt),l=r.dot(dt);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var pt=new Qe,mt=new K,ht=new K,gt=class{constructor(e=new K,t=-1){this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?pt.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;mt.subVectors(e,this.center);let t=mt.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(mt,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ht.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(mt.copy(e.center).add(ht)),this.expandByPoint(mt.copy(e.center).sub(ht))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},_t=new K,vt=new K,yt=new K,bt=new K,xt=new K,St=new K,Ct=new K,wt=class{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,_t)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=_t.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(_t.copy(this.origin).addScaledVector(this.direction,t),_t.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){vt.copy(e).add(t).multiplyScalar(.5),yt.copy(t).sub(e).normalize(),bt.copy(this.origin).sub(vt);let i=e.distanceTo(t)*.5,a=-this.direction.dot(yt),o=bt.dot(this.direction),s=-bt.dot(yt),c=bt.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(vt).addScaledVector(yt,d),f}intersectSphere(e,t){_t.subVectors(e.center,this.origin);let n=_t.dot(this.direction),r=_t.dot(_t)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,_t)!==null}intersectTriangle(e,t,n,r,i){xt.subVectors(t,e),St.subVectors(n,e),Ct.crossVectors(xt,St);let a=this.direction.dot(Ct),o;if(a>0){if(r)return null;o=1}else if(a<0)o=-1,a=-a;else return null;bt.subVectors(this.origin,e);let s=o*this.direction.dot(St.crossVectors(bt,St));if(s<0)return null;let c=o*this.direction.dot(xt.cross(bt));if(c<0||s+c>a)return null;let l=-o*bt.dot(Ct);return l<0?null:this.at(l/a,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Tt=class e{constructor(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g){e.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/Et.setFromMatrixColumn(e,0).length(),i=1/Et.setFromMatrixColumn(e,1).length(),a=1/Et.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(Ot,e,kt)}lookAt(e,t,n){let r=this.elements;return Mt.subVectors(e,t),Mt.lengthSq()===0&&(Mt.z=1),Mt.normalize(),At.crossVectors(n,Mt),At.lengthSq()===0&&(Math.abs(n.z)===1?Mt.x+=1e-4:Mt.z+=1e-4,Mt.normalize(),At.crossVectors(n,Mt)),At.normalize(),jt.crossVectors(Mt,At),r[0]=At.x,r[4]=jt.x,r[8]=Mt.x,r[1]=At.y,r[5]=jt.y,r[9]=Mt.y,r[2]=At.z,r[6]=jt.z,r[10]=Mt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],te=r[7],N=r[11],ne=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*N,i[12]=a*w+o*O+s*ee+c*ne,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*N,i[13]=l*w+u*O+d*ee+f*ne,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*N,i[14]=p*w+m*O+h*ee+g*ne,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*N,i[15]=_*w+v*O+y*ee+b*ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15];return p*(+i*s*u-r*c*u-i*o*d+n*c*d+r*o*f-n*s*f)+m*(+t*s*f-t*c*d+i*a*d-r*a*f+r*c*l-i*s*l)+h*(+t*c*u-t*o*f-i*a*u+n*a*f+i*o*l-n*c*l)+g*(-r*o*l-t*s*u+t*o*d+r*a*u-n*a*d+n*s*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=u*h*c-m*d*c+m*s*f-o*h*f-u*s*g+o*d*g,v=p*d*c-l*h*c-p*s*f+a*h*f+l*s*g-a*d*g,y=l*m*c-p*u*c+p*o*f-a*m*f-l*o*g+a*u*g,b=p*u*s-l*m*s-p*o*d+a*m*d+l*o*h-a*u*h,x=t*_+n*v+r*y+i*b;if(x===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/x;return e[0]=_*S,e[1]=(m*d*i-u*h*i-m*r*f+n*h*f+u*r*g-n*d*g)*S,e[2]=(o*h*i-m*s*i+m*r*c-n*h*c-o*r*g+n*s*g)*S,e[3]=(u*s*i-o*d*i-u*r*c+n*d*c+o*r*f-n*s*f)*S,e[4]=v*S,e[5]=(l*h*i-p*d*i+p*r*f-t*h*f-l*r*g+t*d*g)*S,e[6]=(p*s*i-a*h*i-p*r*c+t*h*c+a*r*g-t*s*g)*S,e[7]=(a*d*i-l*s*i+l*r*c-t*d*c-a*r*f+t*s*f)*S,e[8]=y*S,e[9]=(p*u*i-l*m*i-p*n*f+t*m*f+l*n*g-t*u*g)*S,e[10]=(a*m*i-p*o*i+p*n*c-t*m*c-a*n*g+t*o*g)*S,e[11]=(l*o*i-a*u*i-l*n*c+t*u*c+a*n*f-t*o*f)*S,e[12]=b*S,e[13]=(l*m*r-p*u*r+p*n*d-t*m*d-l*n*h+t*u*h)*S,e[14]=(p*o*r-a*m*r-p*n*s+t*m*s+a*n*h-t*o*h)*S,e[15]=(a*u*r-l*o*r+l*n*s-t*u*s-a*n*d+t*o*d)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,i=Et.set(r[0],r[1],r[2]).length(),a=Et.set(r[4],r[5],r[6]).length(),o=Et.set(r[8],r[9],r[10]).length();this.determinant()<0&&(i=-i),e.x=r[12],e.y=r[13],e.z=r[14],Dt.copy(this);let s=1/i,c=1/a,l=1/o;return Dt.elements[0]*=s,Dt.elements[1]*=s,Dt.elements[2]*=s,Dt.elements[4]*=c,Dt.elements[5]*=c,Dt.elements[6]*=c,Dt.elements[8]*=l,Dt.elements[9]*=l,Dt.elements[10]*=l,t.setFromRotationMatrix(Dt),n.x=i,n.y=a,n.z=o,this}makePerspective(e,t,n,r,i,a,o=ie){let s=this.elements,c=2*i/(t-e),l=2*i/(n-r),u=(t+e)/(t-e),d=(n+r)/(n-r),f,p;if(o===2e3)f=-(a+i)/(a-i),p=-2*a*i/(a-i);else if(o===2001)f=-a/(a-i),p=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return s[0]=c,s[4]=0,s[8]=u,s[12]=0,s[1]=0,s[5]=l,s[9]=d,s[13]=0,s[2]=0,s[6]=0,s[10]=f,s[14]=p,s[3]=0,s[7]=0,s[11]=-1,s[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=ie){let s=this.elements,c=1/(t-e),l=1/(n-r),u=1/(a-i),d=(t+e)*c,f=(n+r)*l,p,m;if(o===2e3)p=(a+i)*u,m=-2*u;else if(o===2001)p=i*u,m=-1*u;else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return s[0]=2*c,s[4]=0,s[8]=0,s[12]=-d,s[1]=0,s[5]=2*l,s[9]=0,s[13]=-f,s[2]=0,s[6]=0,s[10]=m,s[14]=-p,s[3]=0,s[7]=0,s[11]=0,s[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},Et=new K,Dt=new Tt,Ot=new K(0,0,0),kt=new K(1,1,1),At=new K,jt=new K,Mt=new K,Nt=new Tt,Pt=new Ye,Ft=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(I(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-I(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(I(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-I(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(I(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-I(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:console.warn(`THREE.Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Nt.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Nt,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Pt.setFromEuler(this),this.setFromQuaternion(Pt,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ft.DEFAULT_ORDER=`XYZ`;var It=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&(1<<e|0))}},Lt=0,Rt=new K,zt=new Ye,Bt=new Tt,Vt=new K,Ht=new K,Ut=new K,Wt=new Ye,Gt=new K(1,0,0),Kt=new K(0,1,0),qt=new K(0,0,1),Jt={type:`added`},Yt={type:`removed`},Xt=class e extends ae{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Lt++}),this.uuid=le(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new K,n=new Ft,r=new Ye,i=new K(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Tt},normalMatrix:{value:new W}}),this.matrix=new Tt,this.matrixWorld=new Tt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new It,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return zt.setFromAxisAngle(e,t),this.quaternion.multiply(zt),this}rotateOnWorldAxis(e,t){return zt.setFromAxisAngle(e,t),this.quaternion.premultiply(zt),this}rotateX(e){return this.rotateOnAxis(Gt,e)}rotateY(e){return this.rotateOnAxis(Kt,e)}rotateZ(e){return this.rotateOnAxis(qt,e)}translateOnAxis(e,t){return Rt.copy(e).applyQuaternion(this.quaternion),this.position.add(Rt.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Gt,e)}translateY(e){return this.translateOnAxis(Kt,e)}translateZ(e){return this.translateOnAxis(qt,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Bt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Vt.copy(e):Vt.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Ht.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bt.lookAt(Ht,Vt,this.up):Bt.lookAt(Vt,Ht,this.up),this.quaternion.setFromRotationMatrix(Bt),r&&(Bt.extractRotation(r.matrixWorld),zt.setFromRotationMatrix(Bt),this.quaternion.premultiply(zt.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(console.error(`THREE.Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(Jt)):console.error(`THREE.Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Yt)),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Bt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Bt.multiply(e.parent.matrixWorld)),e.applyMatrix4(Bt),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ht,e,Ut),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ht,Wt,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++){let r=t[n];(r.matrixWorldAutoUpdate===!0||e===!0)&&r.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let e=this.children;for(let t=0,n=e.length;t<n;t++){let n=e[t];n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,this.name!==``&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map(e=>({boxInitialized:e.boxInitialized,boxMin:e.box.min.toArray(),boxMax:e.box.max.toArray(),sphereInitialized:e.sphereInitialized,sphereRadius:e.sphere.radius,sphereCenter:e.sphere.center.toArray()})),r.maxGeometryCount=this._maxGeometryCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()}));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}};Xt.DEFAULT_UP=new K(0,1,0),Xt.DEFAULT_MATRIX_AUTO_UPDATE=!0,Xt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Zt=new K,Qt=new K,$t=new K,en=new K,tn=new K,nn=new K,rn=new K,an=new K,on=new K,sn=new K,cn=!1,ln=class e{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Zt.subVectors(e,t),r.cross(Zt);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Zt.subVectors(r,t),Qt.subVectors(n,t),$t.subVectors(e,t);let a=Zt.dot(Zt),o=Zt.dot(Qt),s=Zt.dot($t),c=Qt.dot(Qt),l=Qt.dot($t),u=a*c-o*o;if(u===0)return i.set(-2,-1,-1);let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,en),en.x>=0&&en.y>=0&&en.x+en.y<=1}static getUV(e,t,n,r,i,a,o,s){return cn===!1&&(console.warn(`THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation().`),cn=!0),this.getInterpolation(e,t,n,r,i,a,o,s)}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,en),s.setScalar(0),s.addScaledVector(i,en.x),s.addScaledVector(a,en.y),s.addScaledVector(o,en.z),s}static isFrontFacing(e,t,n,r){return Zt.subVectors(n,t),Qt.subVectors(e,t),Zt.cross(Qt).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Zt.subVectors(this.c,this.b),Qt.subVectors(this.a,this.b),Zt.cross(Qt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getUV(t,n,r,i,a){return cn===!1&&(console.warn(`THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation().`),cn=!0),e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;tn.subVectors(r,n),nn.subVectors(i,n),an.subVectors(e,n);let s=tn.dot(an),c=nn.dot(an);if(s<=0&&c<=0)return t.copy(n);on.subVectors(e,r);let l=tn.dot(on),u=nn.dot(on);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0)return a=s/(s-l),t.copy(n).addScaledVector(tn,a);sn.subVectors(e,i);let f=tn.dot(sn),p=nn.dot(sn);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(nn,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return rn.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(rn,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(tn,a).addScaledVector(nn,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},un={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},dn={h:0,s:0,l:0},fn={h:0,s:0,l:0};function pn(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<1/2?t:n<2/3?e+(t-e)*6*(2/3-n):e}var mn=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=k){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,G.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=G.workingColorSpace){return this.r=e,this.g=t,this.b=n,G.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=G.workingColorSpace){if(e=ue(e,1),t=I(t,0,1),n=I(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=pn(i,r,e+1/3),this.g=pn(i,r,e),this.b=pn(i,r,e-1/3)}return G.toWorkingColorSpace(this,r),this}setStyle(e,t=k){function n(t){t!==void 0&&parseFloat(t)<1&&console.warn(`THREE.Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseInt(i[1],10))/100,Math.min(100,parseInt(i[2],10))/100,Math.min(100,parseInt(i[3],10))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:console.warn(`THREE.Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);console.warn(`THREE.Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=k){let n=un[e.toLowerCase()];return n===void 0?console.warn(`THREE.Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Fe(e.r),this.g=Fe(e.g),this.b=Fe(e.b),this}copyLinearToSRGB(e){return this.r=Ie(e.r),this.g=Ie(e.g),this.b=Ie(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=k){return G.fromWorkingColorSpace(hn.copy(this),e),Math.round(I(hn.r*255,0,255))*65536+Math.round(I(hn.g*255,0,255))*256+Math.round(I(hn.b*255,0,255))}getHexString(e=k){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=G.workingColorSpace){G.fromWorkingColorSpace(hn.copy(this),t);let n=hn.r,r=hn.g,i=hn.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=G.workingColorSpace){return G.fromWorkingColorSpace(hn.copy(this),t),e.r=hn.r,e.g=hn.g,e.b=hn.b,e}getStyle(e=k){G.fromWorkingColorSpace(hn.copy(this),e);let t=hn.r,n=hn.g,r=hn.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(dn),this.setHSL(dn.h+e,dn.s+t,dn.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(dn),e.getHSL(fn);let n=pe(dn.h,fn.h,t),r=pe(dn.s,fn.s,t),i=pe(dn.l,fn.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},hn=new mn;mn.NAMES=un;var gn=0,_n=class extends ae{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gn++}),this.uuid=le(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new mn(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ne,this.stencilZFail=ne,this.stencilZPass=ne,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];if(r===void 0){console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`);continue}r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,this.name!==``&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==0&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==204&&(n.blendSrc=this.blendSrc),this.blendDst!==205&&(n.blendDst=this.blendDst),this.blendEquation!==100&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==7680&&(n.stencilFail=this.stencilFail),this.stencilZFail!==7680&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==7680&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==`round`&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==`round`&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},vn=class extends _n{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new mn(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},yn=new K,bn=new U,xn=class{constructor(e,t,n=!1){if(Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=P,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=p,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn(`THREE.BufferAttribute: "updateRange" is deprecated and removed in r169. Use "addUpdateRange()" instead.`),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)bn.fromBufferAttribute(this,t),bn.applyMatrix3(e),this.setXY(t,bn.x,bn.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)yn.fromBufferAttribute(this,t),yn.applyMatrix3(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)yn.fromBufferAttribute(this,t),yn.applyMatrix4(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)yn.fromBufferAttribute(this,t),yn.applyNormalMatrix(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)yn.fromBufferAttribute(this,t),yn.transformDirection(e),this.setXYZ(t,yn.x,yn.y,yn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Ce(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=H(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Ce(t,this.array)),t}setX(e,t){return this.normalized&&(t=H(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Ce(t,this.array)),t}setY(e,t){return this.normalized&&(t=H(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Ce(t,this.array)),t}setZ(e,t){return this.normalized&&(t=H(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Ce(t,this.array)),t}setW(e,t){return this.normalized&&(t=H(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=H(t,this.array),n=H(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=H(t,this.array),n=H(n,this.array),r=H(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=H(t,this.array),n=H(n,this.array),r=H(r,this.array),i=H(i,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==``&&(e.name=this.name),this.usage!==35044&&(e.usage=this.usage),e}},Sn=class extends xn{constructor(e,t,n){super(new Uint16Array(e),t,n)}},Cn=class extends xn{constructor(e,t,n){super(new Uint32Array(e),t,n)}},wn=class extends xn{constructor(e,t,n){super(new Float32Array(e),t,n)}},Tn=0,En=new Tt,Dn=new Xt,On=new K,kn=new Qe,An=new Qe,jn=new K,Mn=class e extends ae{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Tn++}),this.uuid=le(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(Ee(e)?Cn:Sn)(e,1):e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new W().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return En.makeRotationFromQuaternion(e),this.applyMatrix4(En),this}rotateX(e){return En.makeRotationX(e),this.applyMatrix4(En),this}rotateY(e){return En.makeRotationY(e),this.applyMatrix4(En),this}rotateZ(e){return En.makeRotationZ(e),this.applyMatrix4(En),this}translate(e,t,n){return En.makeTranslation(e,t,n),this.applyMatrix4(En),this}scale(e,t,n){return En.makeScale(e,t,n),this.applyMatrix4(En),this}lookAt(e){return Dn.lookAt(e),Dn.updateMatrix(),this.applyMatrix4(Dn.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(On).negate(),this.translate(On.x,On.y,On.z),this}setFromPoints(e){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}return this.setAttribute(`position`,new wn(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qe);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error(`THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".`,this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];kn.setFromBufferAttribute(n),this.morphTargetsRelative?(jn.addVectors(this.boundingBox.min,kn.min),this.boundingBox.expandByPoint(jn),jn.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(jn)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error(`THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){console.error(`THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".`,this),this.boundingSphere.set(new K,1/0);return}if(e){let n=this.boundingSphere.center;if(kn.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];An.setFromBufferAttribute(n),this.morphTargetsRelative?(jn.addVectors(kn.min,An.min),kn.expandByPoint(jn),jn.addVectors(kn.max,An.max),kn.expandByPoint(jn)):(kn.expandByPoint(An.min),kn.expandByPoint(An.max))}kn.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)jn.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(jn));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)jn.fromBufferAttribute(a,t),o&&(On.fromBufferAttribute(e,t),jn.add(On)),r=Math.max(r,n.distanceToSquared(jn))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error(`THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){console.error(`THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=e.array,r=t.position.array,i=t.normal.array,a=t.uv.array,o=r.length/3;this.hasAttribute(`tangent`)===!1&&this.setAttribute(`tangent`,new xn(new Float32Array(4*o),4));let s=this.getAttribute(`tangent`).array,c=[],l=[];for(let e=0;e<o;e++)c[e]=new K,l[e]=new K;let u=new K,d=new K,f=new K,p=new U,m=new U,h=new U,g=new K,_=new K;function v(e,t,n){u.fromArray(r,e*3),d.fromArray(r,t*3),f.fromArray(r,n*3),p.fromArray(a,e*2),m.fromArray(a,t*2),h.fromArray(a,n*2),d.sub(u),f.sub(u),m.sub(p),h.sub(p);let i=1/(m.x*h.y-h.x*m.y);isFinite(i)&&(g.copy(d).multiplyScalar(h.y).addScaledVector(f,-m.y).multiplyScalar(i),_.copy(f).multiplyScalar(m.x).addScaledVector(d,-h.x).multiplyScalar(i),c[e].add(g),c[t].add(g),c[n].add(g),l[e].add(_),l[t].add(_),l[n].add(_))}let y=this.groups;y.length===0&&(y=[{start:0,count:n.length}]);for(let e=0,t=y.length;e<t;++e){let t=y[e],r=t.start,i=t.count;for(let e=r,t=r+i;e<t;e+=3)v(n[e+0],n[e+1],n[e+2])}let b=new K,x=new K,S=new K,C=new K;function w(e){S.fromArray(i,e*3),C.copy(S);let t=c[e];b.copy(t),b.sub(S.multiplyScalar(S.dot(t))).normalize(),x.crossVectors(C,t);let n=x.dot(l[e])<0?-1:1;s[e*4]=b.x,s[e*4+1]=b.y,s[e*4+2]=b.z,s[e*4+3]=n}for(let e=0,t=y.length;e<t;++e){let t=y[e],r=t.start,i=t.count;for(let e=r,t=r+i;e<t;e+=3)w(n[e+0]),w(n[e+1]),w(n[e+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0)n=new xn(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new K,i=new K,a=new K,o=new K,s=new K,c=new K,l=new K,u=new K;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)jn.fromBufferAttribute(e,t),jn.normalize(),e.setXYZ(t,jn.x,jn.y,jn.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new xn(a,r,i)}if(this.index===null)return console.warn(`THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=i[e],o=t(a,r);n.setAttribute(e,o)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=o[e],a=t(n,r);i.push(a)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.6,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.type,this.name!==``&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:`dispose`})}},Nn=new Tt,Pn=new wt,Fn=new gt,In=new K,Ln=new K,Rn=new K,zn=new K,Bn=new K,Vn=new K,Hn=new U,Un=new U,Wn=new U,Gn=new K,Kn=new K,qn=new K,Jn=new K,Yn=new K,Xn=class extends Xt{constructor(e=new Mn,t=new vn){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Vn.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Bn.fromBufferAttribute(s,e),a?Vn.addScaledVector(Bn,r):Vn.addScaledVector(Bn.sub(t),r))}t.add(Vn)}return t}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Fn.copy(n.boundingSphere),Fn.applyMatrix4(i),Pn.copy(e.ray).recast(e.near),!(Fn.containsPoint(Pn.origin)===!1&&(Pn.intersectSphere(Fn,In)===null||Pn.origin.distanceToSquared(In)>(e.far-e.near)**2))&&(Nn.copy(i).invert(),Pn.copy(e.ray).applyMatrix4(Nn),(n.boundingBox===null||Pn.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Pn)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=Qn(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=Qn(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=Qn(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=Qn(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function Zn(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;Yn.copy(s),Yn.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(Yn);return l<n.near||l>n.far?null:{distance:l,point:Yn.clone(),object:e}}function Qn(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Ln),e.getVertexPosition(c,Rn),e.getVertexPosition(l,zn);let u=Zn(e,t,n,r,Ln,Rn,zn,Jn);if(u){i&&(Hn.fromBufferAttribute(i,s),Un.fromBufferAttribute(i,c),Wn.fromBufferAttribute(i,l),u.uv=ln.getInterpolation(Jn,Ln,Rn,zn,Hn,Un,Wn,new U)),a&&(Hn.fromBufferAttribute(a,s),Un.fromBufferAttribute(a,c),Wn.fromBufferAttribute(a,l),u.uv1=ln.getInterpolation(Jn,Ln,Rn,zn,Hn,Un,Wn,new U),u.uv2=u.uv1),o&&(Gn.fromBufferAttribute(o,s),Kn.fromBufferAttribute(o,c),qn.fromBufferAttribute(o,l),u.normal=ln.getInterpolation(Jn,Ln,Rn,zn,Gn,Kn,qn,new K),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let e={a:s,b:c,c:l,normal:new K,materialIndex:0};ln.getNormal(Ln,Rn,zn,e.normal),u.face=e}return u}var $n=class e extends Mn{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new wn(c,3)),this.setAttribute(`normal`,new wn(l,3)),this.setAttribute(`uv`,new wn(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new K;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function er(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)?i.isRenderTargetTexture?(console.warn(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone():Array.isArray(i)?t[n][r]=i.slice():t[n][r]=i}}return t}function tr(e){let t={};for(let n=0;n<e.length;n++){let r=er(e[n]);for(let e in r)t[e]=r[e]}return t}function nr(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function rr(e){return e.getRenderTarget()===null?e.outputColorSpace:G.workingColorSpace}var ir={clone:er,merge:tr},ar=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,or=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,sr=class extends _n{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ar,this.fragmentShader=or,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=er(e.uniforms),this.uniformsGroups=nr(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},cr=class extends Xt{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new Tt,this.projectionMatrix=new Tt,this.projectionMatrixInverse=new Tt,this.coordinateSystem=ie}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},lr=class extends cr{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ce*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(se*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ce*2*Math.atan(Math.tan(se*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(se*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ur=-90,dr=1,fr=class extends Xt{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new lr(ur,dr,e,t);r.layers=this.layers,this.add(r);let i=new lr(ur,dr,e,t);i.layers=this.layers,this.add(i);let a=new lr(ur,dr,e,t);a.layers=this.layers,this.add(a);let o=new lr(ur,dr,e,t);o.layers=this.layers,this.add(o);let s=new lr(ur,dr,e,t);s.layers=this.layers,this.add(s);let c=new lr(ur,dr,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,i),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,s),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=m,e.setRenderTarget(n,5,r),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},pr=class extends Ue{constructor(e,t,n,r,i,a,o,s,c,l){e=e===void 0?[]:e,t=t===void 0?301:t,super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},mr=class extends Ke{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];t.encoding!==void 0&&(Ae(`THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace.`),t.colorSpace=t.encoding===3001?k:``),this.texture=new pr(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter===void 0?c:t.minFilter}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new $n(5,5,5),i=new sr({name:`CubemapFromEquirect`,uniforms:er(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Xn(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=c),new fr(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},hr=new K,gr=new K,_r=new W,vr=class{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=hr.subVectors(n,t).cross(gr.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(hr),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let i=-(e.start.dot(this.normal)+this.constant)/r;return i<0||i>1?null:t.copy(e.start).addScaledVector(n,i)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||_r.getNormalMatrix(e),r=this.coplanarPoint(hr).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},yr=new gt,br=new K,xr=class{constructor(e=new vr,t=new vr,n=new vr,r=new vr,i=new vr,a=new vr){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=ie){let n=this.planes,r=e.elements,i=r[0],a=r[1],o=r[2],s=r[3],c=r[4],l=r[5],u=r[6],d=r[7],f=r[8],p=r[9],m=r[10],h=r[11],g=r[12],_=r[13],v=r[14],y=r[15];if(n[0].setComponents(s-i,d-c,h-f,y-g).normalize(),n[1].setComponents(s+i,d+c,h+f,y+g).normalize(),n[2].setComponents(s+a,d+l,h+p,y+_).normalize(),n[3].setComponents(s-a,d-l,h-p,y-_).normalize(),n[4].setComponents(s-o,d-u,h-m,y-v).normalize(),t===2e3)n[5].setComponents(s+o,d+u,h+m,y+v).normalize();else if(t===2001)n[5].setComponents(o,u,m,v).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),yr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),yr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(yr)}intersectsSprite(e){return yr.center.set(0,0,0),yr.radius=.7071067811865476,yr.applyMatrix4(e.matrixWorld),this.intersectsSphere(yr)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(br.x=r.normal.x>0?e.max.x:e.min.x,br.y=r.normal.y>0?e.max.y:e.min.y,br.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(br)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Sr(){let e=null,t=!1,n=null,r=null;function i(t,a){n(t,a),r=e.requestAnimationFrame(i)}return{start:function(){t!==!0&&n!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Cr(e,t){let n=t.isWebGL2,r=new WeakMap;function i(t,r){let i=t.array,a=t.usage,o=i.byteLength,s=e.createBuffer();e.bindBuffer(r,s),e.bufferData(r,i,a),t.onUploadCallback();let c;if(i instanceof Float32Array)c=e.FLOAT;else if(i instanceof Uint16Array){if(t.isFloat16BufferAttribute){if(n)c=e.HALF_FLOAT;else throw Error(`THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.`)}else c=e.UNSIGNED_SHORT}else if(i instanceof Int16Array)c=e.SHORT;else if(i instanceof Uint32Array)c=e.UNSIGNED_INT;else if(i instanceof Int32Array)c=e.INT;else if(i instanceof Int8Array)c=e.BYTE;else if(i instanceof Uint8Array)c=e.UNSIGNED_BYTE;else if(i instanceof Uint8ClampedArray)c=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+i);return{buffer:s,type:c,bytesPerElement:i.BYTES_PER_ELEMENT,version:t.version,size:o}}function a(t,r,i){let a=r.array,o=r._updateRange,s=r.updateRanges;if(e.bindBuffer(i,t),o.count===-1&&s.length===0&&e.bufferSubData(i,0,a),s.length!==0){for(let t=0,r=s.length;t<r;t++){let r=s[t];n?e.bufferSubData(i,r.start*a.BYTES_PER_ELEMENT,a,r.start,r.count):e.bufferSubData(i,r.start*a.BYTES_PER_ELEMENT,a.subarray(r.start,r.start+r.count))}r.clearUpdateRanges()}o.count!==-1&&(n?e.bufferSubData(i,o.offset*a.BYTES_PER_ELEMENT,a,o.offset,o.count):e.bufferSubData(i,o.offset*a.BYTES_PER_ELEMENT,a.subarray(o.offset,o.offset+o.count)),o.count=-1),r.onUploadCallback()}function o(e){return e.isInterleavedBufferAttribute&&(e=e.data),r.get(e)}function s(t){t.isInterleavedBufferAttribute&&(t=t.data);let n=r.get(t);n&&(e.deleteBuffer(n.buffer),r.delete(t))}function c(e,t){if(e.isGLBufferAttribute){let t=r.get(e);(!t||t.version<e.version)&&r.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}e.isInterleavedBufferAttribute&&(e=e.data);let n=r.get(e);if(n===void 0)r.set(e,i(e,t));else if(n.version<e.version){if(n.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);a(n.buffer,e,t),n.version=e.version}}return{get:o,remove:s,update:c}}var wr=class e extends Mn{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new wn(p,3)),this.setAttribute(`normal`,new wn(m,3)),this.setAttribute(`uv`,new wn(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},q={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_v0 0.339
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_v1 0.276
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_v4 0.046
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_v5 0.016
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_v6 0.0038
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_fragment:`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},J={common:{diffuse:{value:new mn(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new W}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new W}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new W}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new W},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new W},normalScale:{value:new U(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new W},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new W}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new W}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new W}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new mn(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new mn(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0},uvTransform:{value:new W}},sprite:{diffuse:{value:new mn(16777215)},opacity:{value:1},center:{value:new U(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}}},Tr={basic:{uniforms:tr([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.fog]),vertexShader:q.meshbasic_vert,fragmentShader:q.meshbasic_frag},lambert:{uniforms:tr([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new mn(0)}}]),vertexShader:q.meshlambert_vert,fragmentShader:q.meshlambert_frag},phong:{uniforms:tr([J.common,J.specularmap,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.fog,J.lights,{emissive:{value:new mn(0)},specular:{value:new mn(1118481)},shininess:{value:30}}]),vertexShader:q.meshphong_vert,fragmentShader:q.meshphong_frag},standard:{uniforms:tr([J.common,J.envmap,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.roughnessmap,J.metalnessmap,J.fog,J.lights,{emissive:{value:new mn(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag},toon:{uniforms:tr([J.common,J.aomap,J.lightmap,J.emissivemap,J.bumpmap,J.normalmap,J.displacementmap,J.gradientmap,J.fog,J.lights,{emissive:{value:new mn(0)}}]),vertexShader:q.meshtoon_vert,fragmentShader:q.meshtoon_frag},matcap:{uniforms:tr([J.common,J.bumpmap,J.normalmap,J.displacementmap,J.fog,{matcap:{value:null}}]),vertexShader:q.meshmatcap_vert,fragmentShader:q.meshmatcap_frag},points:{uniforms:tr([J.points,J.fog]),vertexShader:q.points_vert,fragmentShader:q.points_frag},dashed:{uniforms:tr([J.common,J.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:q.linedashed_vert,fragmentShader:q.linedashed_frag},depth:{uniforms:tr([J.common,J.displacementmap]),vertexShader:q.depth_vert,fragmentShader:q.depth_frag},normal:{uniforms:tr([J.common,J.bumpmap,J.normalmap,J.displacementmap,{opacity:{value:1}}]),vertexShader:q.meshnormal_vert,fragmentShader:q.meshnormal_frag},sprite:{uniforms:tr([J.sprite,J.fog]),vertexShader:q.sprite_vert,fragmentShader:q.sprite_frag},background:{uniforms:{uvTransform:{value:new W},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:q.background_vert,fragmentShader:q.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:q.backgroundCube_vert,fragmentShader:q.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:q.cube_vert,fragmentShader:q.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:q.equirect_vert,fragmentShader:q.equirect_frag},distanceRGBA:{uniforms:tr([J.common,J.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:q.distanceRGBA_vert,fragmentShader:q.distanceRGBA_frag},shadow:{uniforms:tr([J.lights,J.fog,{color:{value:new mn(0)},opacity:{value:1}}]),vertexShader:q.shadow_vert,fragmentShader:q.shadow_frag}};Tr.physical={uniforms:tr([Tr.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new W},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new W},clearcoatNormalScale:{value:new U(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new W},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new W},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new W},sheen:{value:0},sheenColor:{value:new mn(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new W},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new W},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new W},transmissionSamplerSize:{value:new U},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new W},attenuationDistance:{value:0},attenuationColor:{value:new mn(0)},specularColor:{value:new mn(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new W},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new W},anisotropyVector:{value:new U},anisotropyMap:{value:null},anisotropyMapTransform:{value:new W}}]),vertexShader:q.meshphysical_vert,fragmentShader:q.meshphysical_frag};var Er={r:0,b:0,g:0};function Dr(e,t,n,r,i,a,o){let s=new mn(0),c=a===!0?0:1,l,u,d=null,f=0,p=null;function m(a,m){let g=!1,_=m.isScene===!0?m.background:null;_&&_.isTexture&&(_=(m.backgroundBlurriness>0?n:t).get(_)),_===null?h(s,c):_&&_.isColor&&(h(_,1),g=!0);let v=e.xr.getEnvironmentBlendMode();v===`additive`?r.buffers.color.setClear(0,0,0,1,o):v===`alpha-blend`&&r.buffers.color.setClear(0,0,0,0,o),(e.autoClear||g)&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),_&&(_.isCubeTexture||_.mapping===306)?(u===void 0&&(u=new Xn(new $n(1,1,1),new sr({name:`BackgroundCubeMaterial`,uniforms:er(Tr.backgroundCube.uniforms),vertexShader:Tr.backgroundCube.vertexShader,fragmentShader:Tr.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(u)),u.material.uniforms.envMap.value=_,u.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,u.material.toneMapped=G.getTransfer(_.colorSpace)!==te,(d!==_||f!==_.version||p!==e.toneMapping)&&(u.material.needsUpdate=!0,d=_,f=_.version,p=e.toneMapping),u.layers.enableAll(),a.unshift(u,u.geometry,u.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new Xn(new wr(2,2),new sr({name:`BackgroundMaterial`,uniforms:er(Tr.background.uniforms),vertexShader:Tr.background.vertexShader,fragmentShader:Tr.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,l.material.toneMapped=G.getTransfer(_.colorSpace)!==te,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(d!==_||f!==_.version||p!==e.toneMapping)&&(l.material.needsUpdate=!0,d=_,f=_.version,p=e.toneMapping),l.layers.enableAll(),a.unshift(l,l.geometry,l.material,0,0,null))}function h(t,n){t.getRGB(Er,rr(e)),r.buffers.color.setClear(Er.r,Er.g,Er.b,n,o)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,h(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,h(s,c)},render:m}}function Or(e,t,n,r){let i=e.getParameter(e.MAX_VERTEX_ATTRIBS),a=r.isWebGL2?null:t.get(`OES_vertex_array_object`),o=r.isWebGL2||a!==null,s={},c=g(null),l=c,u=!1;function d(t,r,i,a,s){let c=!1;if(o){let e=h(a,i,r);l!==e&&(l=e,p(l.object)),c=_(t,a,i,s),c&&v(t,a,i,s)}else{let e=r.wireframe===!0;(l.geometry!==a.id||l.program!==i.id||l.wireframe!==e)&&(l.geometry=a.id,l.program=i.id,l.wireframe=e,c=!0)}s!==null&&n.update(s,e.ELEMENT_ARRAY_BUFFER),(c||u)&&(u=!1,w(t,r,i,a),s!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,n.get(s).buffer))}function f(){return r.isWebGL2?e.createVertexArray():a.createVertexArrayOES()}function p(t){return r.isWebGL2?e.bindVertexArray(t):a.bindVertexArrayOES(t)}function m(t){return r.isWebGL2?e.deleteVertexArray(t):a.deleteVertexArrayOES(t)}function h(e,t,n){let r=n.wireframe===!0,i=s[e.id];i===void 0&&(i={},s[e.id]=i);let a=i[t.id];a===void 0&&(a={},i[t.id]=a);let o=a[r];return o===void 0&&(o=g(f()),a[r]=o),o}function g(e){let t=[],n=[],r=[];for(let e=0;e<i;e++)t[e]=0,n[e]=0,r[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:n,attributeDivisors:r,object:e,attributes:{},index:null}}function _(e,t,n,r){let i=l.attributes,a=t.attributes,o=0,s=n.getAttributes();for(let t in s)if(s[t].location>=0){let n=i[t],r=a[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;o++}return l.attributesNum!==o||l.index!==r}function v(e,t,n,r){let i={},a=t.attributes,o=0,s=n.getAttributes();for(let t in s)if(s[t].location>=0){let n=a[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,o++}l.attributes=i,l.attributesNum=o,l.index=r}function y(){let e=l.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function b(e){x(e,0)}function x(n,i){let a=l.newAttributes,o=l.enabledAttributes,s=l.attributeDivisors;a[n]=1,o[n]===0&&(e.enableVertexAttribArray(n),o[n]=1),s[n]!==i&&((r.isWebGL2?e:t.get(`ANGLE_instanced_arrays`))[r.isWebGL2?`vertexAttribDivisor`:`vertexAttribDivisorANGLE`](n,i),s[n]=i)}function S(){let t=l.newAttributes,n=l.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function C(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function w(i,a,o,s){if(r.isWebGL2===!1&&(i.isInstancedMesh||s.isInstancedBufferGeometry)&&t.get(`ANGLE_instanced_arrays`)===null)return;y();let c=s.attributes,l=o.getAttributes(),u=a.defaultAttributeValues;for(let t in l){let a=l[t];if(a.location>=0){let o=c[t];if(o===void 0&&(t===`instanceMatrix`&&i.instanceMatrix&&(o=i.instanceMatrix),t===`instanceColor`&&i.instanceColor&&(o=i.instanceColor)),o!==void 0){let t=o.normalized,c=o.itemSize,l=n.get(o);if(l===void 0)continue;let u=l.buffer,d=l.type,f=l.bytesPerElement,p=r.isWebGL2===!0&&(d===e.INT||d===e.UNSIGNED_INT||o.gpuType===1013);if(o.isInterleavedBufferAttribute){let n=o.data,r=n.stride,l=o.offset;if(n.isInstancedInterleavedBuffer){for(let e=0;e<a.locationSize;e++)x(a.location+e,n.meshPerAttribute);i.isInstancedMesh!==!0&&s._maxInstanceCount===void 0&&(s._maxInstanceCount=n.meshPerAttribute*n.count)}else for(let e=0;e<a.locationSize;e++)b(a.location+e);e.bindBuffer(e.ARRAY_BUFFER,u);for(let e=0;e<a.locationSize;e++)C(a.location+e,c/a.locationSize,d,t,r*f,(l+c/a.locationSize*e)*f,p)}else{if(o.isInstancedBufferAttribute){for(let e=0;e<a.locationSize;e++)x(a.location+e,o.meshPerAttribute);i.isInstancedMesh!==!0&&s._maxInstanceCount===void 0&&(s._maxInstanceCount=o.meshPerAttribute*o.count)}else for(let e=0;e<a.locationSize;e++)b(a.location+e);e.bindBuffer(e.ARRAY_BUFFER,u);for(let e=0;e<a.locationSize;e++)C(a.location+e,c/a.locationSize,d,t,c*f,c/a.locationSize*e*f,p)}}else if(u!==void 0){let n=u[t];if(n!==void 0)switch(n.length){case 2:e.vertexAttrib2fv(a.location,n);break;case 3:e.vertexAttrib3fv(a.location,n);break;case 4:e.vertexAttrib4fv(a.location,n);break;default:e.vertexAttrib1fv(a.location,n)}}}}S()}function T(){O();for(let e in s){let t=s[e];for(let e in t){let n=t[e];for(let e in n)m(n[e].object),delete n[e];delete t[e]}delete s[e]}}function E(e){if(s[e.id]===void 0)return;let t=s[e.id];for(let e in t){let n=t[e];for(let e in n)m(n[e].object),delete n[e];delete t[e]}delete s[e.id]}function D(e){for(let t in s){let n=s[t];if(n[e.id]===void 0)continue;let r=n[e.id];for(let e in r)m(r[e].object),delete r[e];delete n[e.id]}}function O(){k(),u=!0,l!==c&&(l=c,p(l.object))}function k(){c.geometry=null,c.program=null,c.wireframe=!1}return{setup:d,reset:O,resetDefaultState:k,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfProgram:D,initAttributes:y,enableAttribute:b,disableUnusedAttributes:S}}function kr(e,t,n,r){let i=r.isWebGL2,a;function o(e){a=e}function s(t,r){e.drawArrays(a,t,r),n.update(r,a,1)}function c(r,o,s){if(s===0)return;let c,l;if(i)c=e,l=`drawArraysInstanced`;else if(c=t.get(`ANGLE_instanced_arrays`),l=`drawArraysInstancedANGLE`,c===null){console.error(`THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.`);return}c[l](a,r,o,s),n.update(o,a,s)}function l(e,r,i){if(i===0)return;let o=t.get(`WEBGL_multi_draw`);if(o===null)for(let t=0;t<i;t++)this.render(e[t],r[t]);else{o.multiDrawArraysWEBGL(a,e,0,r,0,i);let t=0;for(let e=0;e<i;e++)t+=r[e];n.update(t,a,1)}}this.setMode=o,this.render=s,this.renderInstances=c,this.renderMultiDraw=l}function Ar(e,t,n){let r;function i(){if(r!==void 0)return r;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);r=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else r=0;return r}function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=typeof WebGL2RenderingContext<`u`&&e.constructor.name===`WebGL2RenderingContext`,s=n.precision===void 0?`highp`:n.precision,c=a(s);c!==s&&(console.warn(`THREE.WebGLRenderer:`,s,`not supported, using`,c,`instead.`),s=c);let l=o||t.has(`WEBGL_draw_buffers`),u=n.logarithmicDepthBuffer===!0,d=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=e.getParameter(e.MAX_TEXTURE_SIZE),m=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),h=e.getParameter(e.MAX_VERTEX_ATTRIBS),g=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),_=e.getParameter(e.MAX_VARYING_VECTORS),v=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),y=f>0,b=o||t.has(`OES_texture_float`),x=y&&b,S=o?e.getParameter(e.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:l,getMaxAnisotropy:i,getMaxPrecision:a,precision:s,logarithmicDepthBuffer:u,maxTextures:d,maxVertexTextures:f,maxTextureSize:p,maxCubemapSize:m,maxAttributes:h,maxVertexUniforms:g,maxVaryings:_,maxFragmentUniforms:v,vertexTextures:y,floatFragmentTextures:b,floatVertexTextures:x,maxSamples:S}}function jr(e){let t=this,n=null,r=0,i=!1,a=!1,o=new vr,s=new W,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}function Mr(e){let t=new WeakMap;function n(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function r(r){if(r&&r.isTexture){let a=r.mapping;if(a===303||a===304){if(t.has(r)){let e=t.get(r).texture;return n(e,r.mapping)}{let a=r.image;if(a&&a.height>0){let o=new mr(a.height/2);return o.fromEquirectangularTexture(e,r),t.set(r,o),r.addEventListener(`dispose`,i),n(o.texture,r.mapping)}return null}}}return r}function i(e){let n=e.target;n.removeEventListener(`dispose`,i);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function a(){t=new WeakMap}return{get:r,dispose:a}}var Nr=class extends cr{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Pr=4,Fr=[.125,.215,.35,.446,.526,.582],Ir=20,Lr=new Nr,Rr=new mn,zr=null,Br=0,Vr=0,Hr=(1+Math.sqrt(5))/2,Ur=1/Hr,Wr=[new K(1,1,1),new K(-1,1,1),new K(1,1,-1),new K(-1,1,-1),new K(0,Hr,Ur),new K(0,Hr,-Ur),new K(Ur,0,Hr),new K(-Ur,0,Hr),new K(Hr,Ur,0),new K(-Hr,Ur,0)],Gr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){zr=this._renderer.getRenderTarget(),Br=this._renderer.getActiveCubeFace(),Vr=this._renderer.getActiveMipmapLevel(),this._setSize(256);let i=this._allocateTargets();return i.depthBuffer=!0,this._sceneToCubeUV(e,n,r,i),t>0&&this._blur(i,0,0,t),this._applyPMREM(i),this._cleanup(i),i}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Zr(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Xr(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=2**this._lodMax}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(zr,Br,Vr),e.scissorTest=!1,Jr(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),zr=this._renderer.getRenderTarget(),Br=this._renderer.getActiveCubeFace(),Vr=this._renderer.getActiveMipmapLevel();let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:c,minFilter:c,generateMipmaps:!1,type:m,format:g,colorSpace:A,depthBuffer:!1},r=qr(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=qr(e,t,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Kr(r)),this._blurMaterial=Yr(r,e,t)}return r}_compileMaterial(e){let t=new Xn(this._lodPlanes[0],e);this._renderer.compile(t,Lr)}_sceneToCubeUV(e,t,n,r){let i=new lr(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],s=this._renderer,c=s.autoClear,l=s.toneMapping;s.getClearColor(Rr),s.toneMapping=0,s.autoClear=!1;let u=new vn({name:`PMREM.Background`,side:1,depthWrite:!1,depthTest:!1}),d=new Xn(new $n,u),f=!1,p=e.background;p?p.isColor&&(u.color.copy(p),e.background=null,f=!0):(u.color.copy(Rr),f=!0);for(let t=0;t<6;t++){let n=t%3;n===0?(i.up.set(0,a[t],0),i.lookAt(o[t],0,0)):n===1?(i.up.set(0,0,a[t]),i.lookAt(0,o[t],0)):(i.up.set(0,a[t],0),i.lookAt(0,0,o[t]));let c=this._cubeSize;Jr(r,n*c,t>2?c:0,c,c),s.setRenderTarget(r),f&&s.render(d,i),s.render(e,i)}d.geometry.dispose(),d.material.dispose(),s.toneMapping=l,s.autoClear=c,e.background=p}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===301||e.mapping===302;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Zr()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Xr());let i=r?this._cubemapMaterial:this._equirectMaterial,a=new Xn(this._lodPlanes[0],i),o=i.uniforms;o.envMap.value=e;let s=this._cubeSize;Jr(t,0,0,3*s,2*s),n.setRenderTarget(t),n.render(a,Lr)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let t=1;t<this._lodPlanes.length;t++){let n=Math.sqrt(this._sigmas[t]*this._sigmas[t]-this._sigmas[t-1]*this._sigmas[t-1]),r=Wr[(t-1)%Wr.length];this._blur(e,t-1,t,n,r)}t.autoClear=n}_blur(e,t,n,r,i){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,`latitudinal`,i),this._halfBlur(a,e,n,n,r,`longitudinal`,i)}_halfBlur(e,t,n,r,i,a,o){let s=this._renderer,c=this._blurMaterial;a!==`latitudinal`&&a!==`longitudinal`&&console.error(`blur direction must be either latitudinal or longitudinal!`);let l=new Xn(this._lodPlanes[r],c),u=c.uniforms,d=this._sizeLods[n]-1,f=isFinite(i)?Math.PI/(2*d):2*Math.PI/39,p=i/f,m=isFinite(i)?1+Math.floor(3*p):Ir;m>Ir&&console.warn(`sigmaRadians, ${i}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Ir}`);let h=[],g=0;for(let e=0;e<Ir;++e){let t=e/p,n=Math.exp(-t*t/2);h.push(n),e===0?g+=n:e<m&&(g+=2*n)}for(let e=0;e<h.length;e++)h[e]=h[e]/g;u.envMap.value=e.texture,u.samples.value=m,u.weights.value=h,u.latitudinal.value=a===`latitudinal`,o&&(u.poleAxis.value=o);let{_lodMax:_}=this;u.dTheta.value=f,u.mipInt.value=_-n;let v=this._sizeLods[r];Jr(t,3*v*(r>_-Pr?r-_+Pr:0),4*(this._cubeSize-v),3*v,2*v),s.setRenderTarget(t),s.render(l,Lr)}};function Kr(e){let t=[],n=[],r=[],i=e,a=e-Pr+1+Fr.length;for(let o=0;o<a;o++){let a=2**i;n.push(a);let s=1/a;o>e-Pr?s=Fr[o-e+Pr-1]:o===0&&(s=0),r.push(s);let c=1/(a-2),l=-c,u=1+c,d=[l,l,u,l,u,u,l,l,u,u,l,u],f=new Float32Array(108),p=new Float32Array(72),m=new Float32Array(36);for(let e=0;e<6;e++){let t=e%3*2/3-1,n=e>2?0:-1,r=[t,n,0,t+2/3,n,0,t+2/3,n+1,0,t,n,0,t+2/3,n+1,0,t,n+1,0];f.set(r,18*e),p.set(d,12*e);let i=[e,e,e,e,e,e];m.set(i,6*e)}let h=new Mn;h.setAttribute(`position`,new xn(f,3)),h.setAttribute(`uv`,new xn(p,2)),h.setAttribute(`faceIndex`,new xn(m,1)),t.push(h),i>Pr&&i--}return{lodPlanes:t,sizeLods:n,sigmas:r}}function qr(e,t,n){let r=new Ke(e,t,n);return r.texture.mapping=306,r.texture.name=`PMREM.cubeUv`,r.scissorTest=!0,r}function Jr(e,t,n,r,i){e.viewport.set(t,n,r,i),e.scissor.set(t,n,r,i)}function Yr(e,t,n){let r=new Float32Array(Ir),i=new K(0,1,0);return new sr({name:`SphericalGaussianBlur`,defines:{n:Ir,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/n,CUBEUV_MAX_MIP:`${e}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:r},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:i}},vertexShader:Qr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Xr(){return new sr({name:`EquirectangularToCubeUV`,uniforms:{envMap:{value:null}},vertexShader:Qr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Zr(){return new sr({name:`CubemapToCubeUV`,uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Qr(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Qr(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function $r(e){let t=new WeakMap,n=null;function r(r){if(r&&r.isTexture){let o=r.mapping,s=o===303||o===304,c=o===301||o===302;if(s||c){if(r.isRenderTargetTexture&&r.needsPMREMUpdate===!0){r.needsPMREMUpdate=!1;let i=t.get(r);return n===null&&(n=new Gr(e)),i=s?n.fromEquirectangular(r,i):n.fromCubemap(r,i),t.set(r,i),i.texture}if(t.has(r))return t.get(r).texture;{let o=r.image;if(s&&o&&o.height>0||c&&o&&i(o)){n===null&&(n=new Gr(e));let i=s?n.fromEquirectangular(r):n.fromCubemap(r);return t.set(r,i),r.addEventListener(`dispose`,a),i.texture}return null}}}return r}function i(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(){t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:r,dispose:o}}function ei(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r;switch(n){case`WEBGL_depth_texture`:r=e.getExtension(`WEBGL_depth_texture`)||e.getExtension(`MOZ_WEBGL_depth_texture`)||e.getExtension(`WEBKIT_WEBGL_depth_texture`);break;case`EXT_texture_filter_anisotropic`:r=e.getExtension(`EXT_texture_filter_anisotropic`)||e.getExtension(`MOZ_EXT_texture_filter_anisotropic`)||e.getExtension(`WEBKIT_EXT_texture_filter_anisotropic`);break;case`WEBGL_compressed_texture_s3tc`:r=e.getExtension(`WEBGL_compressed_texture_s3tc`)||e.getExtension(`MOZ_WEBGL_compressed_texture_s3tc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_s3tc`);break;case`WEBGL_compressed_texture_pvrtc`:r=e.getExtension(`WEBGL_compressed_texture_pvrtc`)||e.getExtension(`WEBKIT_WEBGL_compressed_texture_pvrtc`);break;default:r=e.getExtension(n)}return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(e){e.isWebGL2?n(`EXT_color_buffer_float`):(n(`WEBGL_depth_texture`),n(`OES_texture_float`),n(`OES_texture_half_float`),n(`OES_texture_half_float_linear`),n(`OES_standard_derivatives`),n(`OES_element_index_uint`),n(`OES_vertex_array_object`),n(`ANGLE_instanced_arrays`)),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`)},get:function(e){let t=n(e);return t===null&&console.warn(`THREE.WebGLRenderer: `+e+` extension not supported.`),t}}}function ti(e,t,n,r){let i={},a=new WeakMap;function o(e){let s=e.target;s.index!==null&&t.remove(s.index);for(let e in s.attributes)t.remove(s.attributes[e]);for(let e in s.morphAttributes){let n=s.morphAttributes[e];for(let e=0,r=n.length;e<r;e++)t.remove(n[e])}s.removeEventListener(`dispose`,o),delete i[s.id];let c=a.get(s);c&&(t.remove(c),a.delete(s)),r.releaseStatesOfGeometry(s),s.isInstancedBufferGeometry===!0&&delete s._maxInstanceCount,n.memory.geometries--}function s(e,t){return i[t.id]===!0?t:(t.addEventListener(`dispose`,o),i[t.id]=!0,n.memory.geometries++,t)}function c(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER);let i=n.morphAttributes;for(let n in i){let r=i[n];for(let n=0,i=r.length;n<i;n++)t.update(r[n],e.ARRAY_BUFFER)}}function l(e){let n=[],r=e.index,i=e.attributes.position,o=0;if(r!==null){let e=r.array;o=r.version;for(let t=0,r=e.length;t<r;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];n.push(r,i,i,a,a,r)}}else if(i!==void 0){let e=i.array;o=i.version;for(let t=0,r=e.length/3-1;t<r;t+=3){let e=t+0,r=t+1,i=t+2;n.push(e,r,r,i,i,e)}}else return;let s=new(Ee(n)?Cn:Sn)(n,1);s.version=o;let c=a.get(e);c&&t.remove(c),a.set(e,s)}function u(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)}return{get:s,update:c,getWireframeAttribute:u}}function ni(e,t,n,r){let i=r.isWebGL2,a;function o(e){a=e}let s,c;function l(e){s=e.type,c=e.bytesPerElement}function u(t,r){e.drawElements(a,r,s,t*c),n.update(r,a,1)}function d(r,o,l){if(l===0)return;let u,d;if(i)u=e,d=`drawElementsInstanced`;else if(u=t.get(`ANGLE_instanced_arrays`),d=`drawElementsInstancedANGLE`,u===null){console.error(`THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.`);return}u[d](a,o,s,r*c,l),n.update(o,a,l)}function f(e,r,i){if(i===0)return;let o=t.get(`WEBGL_multi_draw`);if(o===null)for(let t=0;t<i;t++)this.render(e[t]/c,r[t]);else{o.multiDrawElementsWEBGL(a,r,0,s,e,0,i);let t=0;for(let e=0;e<i;e++)t+=r[e];n.update(t,a,1)}}this.setMode=o,this.setIndex=l,this.render=u,this.renderInstances=d,this.renderMultiDraw=f}function ri(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:console.error(`THREE.WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function ii(e,t){return e[0]-t[0]}function ai(e,t){return Math.abs(t[1])-Math.abs(e[1])}function oi(e,t,n){let r={},i=new Float32Array(8),a=new WeakMap,o=new We,s=[];for(let e=0;e<8;e++)s[e]=[e,0];function c(c,l,u){let d=c.morphTargetInfluences;if(t.isWebGL2===!0){let r=l.morphAttributes.position||l.morphAttributes.normal||l.morphAttributes.color,i=r===void 0?0:r.length,s=a.get(l);if(s===void 0||s.count!==i){s!==void 0&&s.texture.dispose();let e=l.morphAttributes.position!==void 0,n=l.morphAttributes.normal!==void 0,r=l.morphAttributes.color!==void 0,c=l.morphAttributes.position||[],u=l.morphAttributes.normal||[],d=l.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),r===!0&&(f=3);let m=l.attributes.position.count*f,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*i),_=new qe(g,m,h,i);_.type=p,_.needsUpdate=!0;let v=f*4;for(let t=0;t<i;t++){let i=c[t],a=u[t],s=d[t],l=m*h*4*t;for(let t=0;t<i.count;t++){let c=t*v;e===!0&&(o.fromBufferAttribute(i,t),g[l+c+0]=o.x,g[l+c+1]=o.y,g[l+c+2]=o.z,g[l+c+3]=0),n===!0&&(o.fromBufferAttribute(a,t),g[l+c+4]=o.x,g[l+c+5]=o.y,g[l+c+6]=o.z,g[l+c+7]=0),r===!0&&(o.fromBufferAttribute(s,t),g[l+c+8]=o.x,g[l+c+9]=o.y,g[l+c+10]=o.z,g[l+c+11]=s.itemSize===4?o.w:1)}}s={count:i,texture:_,size:new U(m,h)},a.set(l,s);function y(){_.dispose(),a.delete(l),l.removeEventListener(`dispose`,y)}l.addEventListener(`dispose`,y)}let c=0;for(let e=0;e<d.length;e++)c+=d[e];let f=l.morphTargetsRelative?1:1-c;u.getUniforms().setValue(e,`morphTargetBaseInfluence`,f),u.getUniforms().setValue(e,`morphTargetInfluences`,d),u.getUniforms().setValue(e,`morphTargetsTexture`,s.texture,n),u.getUniforms().setValue(e,`morphTargetsTextureSize`,s.size)}else{let t=d===void 0?0:d.length,n=r[l.id];if(n===void 0||n.length!==t){n=[];for(let e=0;e<t;e++)n[e]=[e,0];r[l.id]=n}for(let e=0;e<t;e++){let t=n[e];t[0]=e,t[1]=d[e]}n.sort(ai);for(let e=0;e<8;e++)e<t&&n[e][1]?(s[e][0]=n[e][0],s[e][1]=n[e][1]):(s[e][0]=2**53-1,s[e][1]=0);s.sort(ii);let a=l.morphAttributes.position,o=l.morphAttributes.normal,c=0;for(let e=0;e<8;e++){let t=s[e],n=t[0],r=t[1];n!==2**53-1&&r?(a&&l.getAttribute(`morphTarget`+e)!==a[n]&&l.setAttribute(`morphTarget`+e,a[n]),o&&l.getAttribute(`morphNormal`+e)!==o[n]&&l.setAttribute(`morphNormal`+e,o[n]),i[e]=r,c+=r):(a&&l.hasAttribute(`morphTarget`+e)===!0&&l.deleteAttribute(`morphTarget`+e),o&&l.hasAttribute(`morphNormal`+e)===!0&&l.deleteAttribute(`morphNormal`+e),i[e]=0)}let f=l.morphTargetsRelative?1:1-c;u.getUniforms().setValue(e,`morphTargetBaseInfluence`,f),u.getUniforms().setValue(e,`morphTargetInfluences`,i)}}return{update:c}}function si(e,t,n,r){let i=new WeakMap;function a(a){let o=r.render.frame,c=a.geometry,l=t.get(a,c);if(i.get(l)!==o&&(t.update(l),i.set(l,o)),a.isInstancedMesh&&(a.hasEventListener(`dispose`,s)===!1&&a.addEventListener(`dispose`,s),i.get(a)!==o&&(n.update(a.instanceMatrix,e.ARRAY_BUFFER),a.instanceColor!==null&&n.update(a.instanceColor,e.ARRAY_BUFFER),i.set(a,o))),a.isSkinnedMesh){let e=a.skeleton;i.get(e)!==o&&(e.update(),i.set(e,o))}return l}function o(){i=new WeakMap}function s(e){let t=e.target;t.removeEventListener(`dispose`,s),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:a,dispose:o}}var ci=class extends Ue{constructor(e,t,n,r,i,o,s,c,l,u){if(u=u===void 0?_:u,u!==1026&&u!==1027)throw Error(`DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);n===void 0&&u===1026&&(n=f),n===void 0&&u===1027&&(n=h),super(null,r,i,o,s,c,u,n,l),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=s===void 0?a:s,this.minFilter=c===void 0?a:c,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},li=new Ue,ui=new ci(1,1);ui.compareFunction=515;var di=new qe,fi=new Je,pi=new pr,mi=[],hi=[],gi=new Float32Array(16),_i=new Float32Array(9),vi=new Float32Array(4);function yi(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=mi[i];if(a===void 0&&(a=new Float32Array(i),mi[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function bi(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function xi(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Si(e,t){let n=hi[t];n===void 0&&(n=new Int32Array(t),hi[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Ci(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function wi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(bi(n,t))return;e.uniform2fv(this.addr,t),xi(n,t)}}function Ti(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(bi(n,t))return;e.uniform3fv(this.addr,t),xi(n,t)}}function Ei(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(bi(n,t))return;e.uniform4fv(this.addr,t),xi(n,t)}}function Di(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(bi(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),xi(n,t)}else{if(bi(n,r))return;vi.set(r),e.uniformMatrix2fv(this.addr,!1,vi),xi(n,r)}}function Oi(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(bi(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),xi(n,t)}else{if(bi(n,r))return;_i.set(r),e.uniformMatrix3fv(this.addr,!1,_i),xi(n,r)}}function ki(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(bi(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),xi(n,t)}else{if(bi(n,r))return;gi.set(r),e.uniformMatrix4fv(this.addr,!1,gi),xi(n,r)}}function Ai(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function ji(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(bi(n,t))return;e.uniform2iv(this.addr,t),xi(n,t)}}function Mi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(bi(n,t))return;e.uniform3iv(this.addr,t),xi(n,t)}}function Ni(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(bi(n,t))return;e.uniform4iv(this.addr,t),xi(n,t)}}function Pi(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Fi(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(bi(n,t))return;e.uniform2uiv(this.addr,t),xi(n,t)}}function Ii(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(bi(n,t))return;e.uniform3uiv(this.addr,t),xi(n,t)}}function Li(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(bi(n,t))return;e.uniform4uiv(this.addr,t),xi(n,t)}}function Ri(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a=this.type===e.SAMPLER_2D_SHADOW?ui:li;n.setTexture2D(t||a,i)}function zi(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||fi,i)}function Bi(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTextureCube(t||pi,i)}function Vi(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||di,i)}function Hi(e){switch(e){case 5126:return Ci;case 35664:return wi;case 35665:return Ti;case 35666:return Ei;case 35674:return Di;case 35675:return Oi;case 35676:return ki;case 5124:case 35670:return Ai;case 35667:case 35671:return ji;case 35668:case 35672:return Mi;case 35669:case 35673:return Ni;case 5125:return Pi;case 36294:return Fi;case 36295:return Ii;case 36296:return Li;case 35678:case 36198:case 36298:case 36306:case 35682:return Ri;case 35679:case 36299:case 36307:return zi;case 35680:case 36300:case 36308:case 36293:return Bi;case 36289:case 36303:case 36311:case 36292:return Vi}}function Ui(e,t){e.uniform1fv(this.addr,t)}function Wi(e,t){let n=yi(t,this.size,2);e.uniform2fv(this.addr,n)}function Gi(e,t){let n=yi(t,this.size,3);e.uniform3fv(this.addr,n)}function Ki(e,t){let n=yi(t,this.size,4);e.uniform4fv(this.addr,n)}function qi(e,t){let n=yi(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function Ji(e,t){let n=yi(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function Yi(e,t){let n=yi(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Xi(e,t){e.uniform1iv(this.addr,t)}function Zi(e,t){e.uniform2iv(this.addr,t)}function Qi(e,t){e.uniform3iv(this.addr,t)}function $i(e,t){e.uniform4iv(this.addr,t)}function ea(e,t){e.uniform1uiv(this.addr,t)}function ta(e,t){e.uniform2uiv(this.addr,t)}function na(e,t){e.uniform3uiv(this.addr,t)}function ra(e,t){e.uniform4uiv(this.addr,t)}function ia(e,t,n){let r=this.cache,i=t.length,a=Si(n,i);bi(r,a)||(e.uniform1iv(this.addr,a),xi(r,a));for(let e=0;e!==i;++e)n.setTexture2D(t[e]||li,a[e])}function aa(e,t,n){let r=this.cache,i=t.length,a=Si(n,i);bi(r,a)||(e.uniform1iv(this.addr,a),xi(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||fi,a[e])}function oa(e,t,n){let r=this.cache,i=t.length,a=Si(n,i);bi(r,a)||(e.uniform1iv(this.addr,a),xi(r,a));for(let e=0;e!==i;++e)n.setTextureCube(t[e]||pi,a[e])}function sa(e,t,n){let r=this.cache,i=t.length,a=Si(n,i);bi(r,a)||(e.uniform1iv(this.addr,a),xi(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||di,a[e])}function ca(e){switch(e){case 5126:return Ui;case 35664:return Wi;case 35665:return Gi;case 35666:return Ki;case 35674:return qi;case 35675:return Ji;case 35676:return Yi;case 5124:case 35670:return Xi;case 35667:case 35671:return Zi;case 35668:case 35672:return Qi;case 35669:case 35673:return $i;case 5125:return ea;case 36294:return ta;case 36295:return na;case 36296:return ra;case 35678:case 36198:case 36298:case 36306:case 35682:return ia;case 35679:case 36299:case 36307:return aa;case 35680:case 36300:case 36308:case 36293:return oa;case 36289:case 36303:case 36311:case 36292:return sa}}var la=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Hi(t.type)}},ua=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=ca(t.type)}},da=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},fa=/(\w+)(\])?(\[|\.)?/g;function pa(e,t){e.seq.push(t),e.map[t.id]=t}function ma(e,t,n){let r=e.name,i=r.length;for(fa.lastIndex=0;;){let a=fa.exec(r),o=fa.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){pa(n,l===void 0?new la(s,e,t):new ua(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new da(s),pa(n,e)),n=e}}}var ha=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);ma(n,e.getUniformLocation(t,n.name),this)}}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function ga(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var _a=37297,va=0;function ya(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}function ba(e){let t=G.getPrimaries(G.workingColorSpace),n=G.getPrimaries(e),r;switch(t===n?r=``:t===`p3`&&n===`rec709`?r=`LinearDisplayP3ToLinearSRGB`:t===`rec709`&&n===`p3`&&(r=`LinearSRGBToLinearDisplayP3`),e){case A:case ee:return[r,`LinearTransferOETF`];case k:case j:return[r,`sRGBTransferOETF`];default:return console.warn(`THREE.WebGLProgram: Unsupported color space:`,e),[r,`LinearTransferOETF`]}}function xa(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=e.getShaderInfoLog(t).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+ya(e.getShaderSource(t),r)}return i}function Sa(e,t){let n=ba(t);return`vec4 ${e}( vec4 value ) { return ${n[0]}( ${n[1]}( value ) ); }`}function Ca(e,t){let n;switch(t){case 1:n=`Linear`;break;case 2:n=`Reinhard`;break;case 3:n=`OptimizedCineon`;break;case 4:n=`ACESFilmic`;break;case 5:n=`Custom`;break;default:console.warn(`THREE.WebGLProgram: Unsupported toneMapping:`,t),n=`Linear`}return`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}function wa(e){return[e.extensionDerivatives||e.envMapCubeUVHeight||e.bumpMap||e.normalMapTangentSpace||e.clearcoatNormalMap||e.flatShading||e.shaderID===`physical`?`#extension GL_OES_standard_derivatives : enable`:``,(e.extensionFragDepth||e.logarithmicDepthBuffer)&&e.rendererExtensionFragDepth?`#extension GL_EXT_frag_depth : enable`:``,e.extensionDrawBuffers&&e.rendererExtensionDrawBuffers?`#extension GL_EXT_draw_buffers : require`:``,(e.extensionShaderTextureLOD||e.envMap||e.transmission)&&e.rendererExtensionShaderTextureLod?`#extension GL_EXT_shader_texture_lod : enable`:``].filter(Da).join(`
`)}function Ta(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Ea(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Da(e){return e!==``}function Oa(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function ka(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Aa=/^[ \t]*#include +<([\w\d./]+)>/gm;function ja(e){return e.replace(Aa,Na)}var Ma=new Map([[`encodings_fragment`,`colorspace_fragment`],[`encodings_pars_fragment`,`colorspace_pars_fragment`],[`output_fragment`,`opaque_fragment`]]);function Na(e,t){let n=q[t];if(n===void 0){let e=Ma.get(t);if(e!==void 0)n=q[e],console.warn(`THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.`,t,e);else throw Error(`Can not resolve #include <`+t+`>`)}return ja(n)}var Pa=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Fa(e){return e.replace(Pa,Ia)}function Ia(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function La(e){let t=`precision `+e.precision+` float;
precision `+e.precision+` int;`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}function Ra(e){let t=`SHADOWMAP_TYPE_BASIC`;return e.shadowMapType===1?t=`SHADOWMAP_TYPE_PCF`:e.shadowMapType===2?t=`SHADOWMAP_TYPE_PCF_SOFT`:e.shadowMapType===3&&(t=`SHADOWMAP_TYPE_VSM`),t}function za(e){let t=`ENVMAP_TYPE_CUBE`;if(e.envMap)switch(e.envMapMode){case 301:case 302:t=`ENVMAP_TYPE_CUBE`;break;case 306:t=`ENVMAP_TYPE_CUBE_UV`}return t}function Ba(e){let t=`ENVMAP_MODE_REFLECTION`;if(e.envMap)switch(e.envMapMode){case 302:t=`ENVMAP_MODE_REFRACTION`}return t}function Va(e){let t=`ENVMAP_BLENDING_NONE`;if(e.envMap)switch(e.combine){case 0:t=`ENVMAP_BLENDING_MULTIPLY`;break;case 1:t=`ENVMAP_BLENDING_MIX`;break;case 2:t=`ENVMAP_BLENDING_ADD`}return t}function Ha(e){let t=e.envMapCubeUVHeight;if(t===null)return null;let n=Math.log2(t)-2,r=1/t;return{texelWidth:1/(3*Math.max(2**n,112)),texelHeight:r,maxMip:n}}function Ua(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Ra(n),l=za(n),u=Ba(n),d=Va(n),f=Ha(n),p=n.isWebGL2?``:wa(n),m=Ta(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(Da).join(`
`),g.length>0&&(g+=`
`),_=[p,`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(Da).join(`
`),_.length>0&&(_+=`
`)):(g=[La(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.batching?`#define USE_BATCHING`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors&&n.isWebGL2?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0&&n.isWebGL2?`#define MORPHTARGETS_TEXTURE`:``,n.morphTargetsCount>0&&n.isWebGL2?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0&&n.isWebGL2?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.useLegacyLights?`#define LEGACY_LIGHTS`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.logarithmicDepthBuffer&&n.rendererExtensionFragDepth?`#define USE_LOGDEPTHBUF_EXT`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )`,`	attribute vec3 morphTarget0;`,`	attribute vec3 morphTarget1;`,`	attribute vec3 morphTarget2;`,`	attribute vec3 morphTarget3;`,`	#ifdef USE_MORPHNORMALS`,`		attribute vec3 morphNormal0;`,`		attribute vec3 morphNormal1;`,`		attribute vec3 morphNormal2;`,`		attribute vec3 morphNormal3;`,`	#else`,`		attribute vec3 morphTarget4;`,`		attribute vec3 morphTarget5;`,`		attribute vec3 morphTarget6;`,`		attribute vec3 morphTarget7;`,`	#endif`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Da).join(`
`),_=[p,La(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,f?`#define CUBEUV_TEXEL_WIDTH `+f.texelWidth:``,f?`#define CUBEUV_TEXEL_HEIGHT `+f.texelHeight:``,f?`#define CUBEUV_MAX_MIP `+f.maxMip+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.useLegacyLights?`#define LEGACY_LIGHTS`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.logarithmicDepthBuffer?`#define USE_LOGDEPTHBUF`:``,n.logarithmicDepthBuffer&&n.rendererExtensionFragDepth?`#define USE_LOGDEPTHBUF_EXT`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:q.tonemapping_pars_fragment,n.toneMapping===0?``:Ca(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,q.colorspace_pars_fragment,Sa(`linearToOutputTexel`,n.outputColorSpace),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Da).join(`
`)),o=ja(o),o=Oa(o,n),o=ka(o,n),s=ja(s),s=Oa(s,n),s=ka(s,n),o=Fa(o),s=Fa(s),n.isWebGL2&&n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[`precision mediump sampler2DArray;`,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`precision mediump sampler2DArray;`,`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+o,b=v+_+s,x=ga(i,i.VERTEX_SHADER,y),S=ga(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.morphTargets===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h).trim(),r=i.getShaderInfoLog(x).trim(),a=i.getShaderInfoLog(S).trim(),o=!0,s=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(o=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=xa(i,x,`vertex`),t=xa(i,S,`fragment`);console.error(`THREE.WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Program Info Log: `+n+`
`+e+`
`+t)}}else n===``?(r===``||a===``)&&(s=!1):console.warn(`THREE.WebGLProgram: Program Info Log:`,n);s&&(t.diagnostics={runnable:o,programLog:n,vertexShader:{log:r,prefix:g},fragmentShader:{log:a,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new ha(i,h),T=Ea(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,_a)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=va++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var Wa=0,Ga=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),i=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(i)===!1&&(a.add(i),i.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Ka(e),t.set(e,n)),n}},Ka=class{constructor(e){this.id=Wa++,this.code=e,this.usedTimes=0}};function qa(e,t,n,r,i,a,o){let s=new It,c=new Ga,l=[],u=i.isWebGL2,d=i.logarithmicDepthBuffer,f=i.vertexTextures,p=i.precision,m={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distanceRGBA`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function h(e){return e===0?`uv`:`uv${e}`}function g(a,s,l,g,_){let v=g.fog,y=_.geometry,b=a.isMeshStandardMaterial?g.environment:null,x=(a.isMeshStandardMaterial?n:t).get(a.envMap||b),S=x&&x.mapping===306?x.image.height:null,C=m[a.type];a.precision!==null&&(p=i.getMaxPrecision(a.precision),p!==a.precision&&console.warn(`THREE.WebGLProgram.getParameters:`,a.precision,`not supported, using`,p,`instead.`));let w=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,T=w===void 0?0:w.length,E=0;y.morphAttributes.position!==void 0&&(E=1),y.morphAttributes.normal!==void 0&&(E=2),y.morphAttributes.color!==void 0&&(E=3);let D,O,k,j;if(C){let e=Tr[C];D=e.vertexShader,O=e.fragmentShader}else D=a.vertexShader,O=a.fragmentShader,c.update(a),k=c.getVertexShaderID(a),j=c.getFragmentShaderID(a);let ee=e.getRenderTarget(),M=_.isInstancedMesh===!0,te=_.isBatchedMesh===!0,N=!!a.map,ne=!!a.matcap,P=!!x,re=!!a.aoMap,ie=!!a.lightMap,ae=!!a.bumpMap,F=!!a.normalMap,oe=!!a.displacementMap,se=!!a.emissiveMap,ce=!!a.metalnessMap,le=!!a.roughnessMap,I=a.anisotropy>0,ue=a.clearcoat>0,de=a.iridescence>0,fe=a.sheen>0,pe=a.transmission>0,me=I&&!!a.anisotropyMap,L=ue&&!!a.clearcoatMap,he=ue&&!!a.clearcoatNormalMap,ge=ue&&!!a.clearcoatRoughnessMap,R=de&&!!a.iridescenceMap,z=de&&!!a.iridescenceThicknessMap,B=fe&&!!a.sheenColorMap,V=fe&&!!a.sheenRoughnessMap,_e=!!a.specularMap,ve=!!a.specularColorMap,ye=!!a.specularIntensityMap,be=pe&&!!a.transmissionMap,xe=pe&&!!a.thicknessMap,Se=!!a.gradientMap,Ce=!!a.alphaMap,H=a.alphaTest>0,we=!!a.alphaHash,U=!!a.extensions,W=!!y.attributes.uv1,Te=!!y.attributes.uv2,Ee=!!y.attributes.uv3,De=0;return a.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(De=e.toneMapping),{isWebGL2:u,shaderID:C,shaderType:a.type,shaderName:a.name,vertexShader:D,fragmentShader:O,defines:a.defines,customVertexShaderID:k,customFragmentShaderID:j,isRawShaderMaterial:a.isRawShaderMaterial===!0,glslVersion:a.glslVersion,precision:p,batching:te,instancing:M,instancingColor:M&&_.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:ee===null?e.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:A,map:N,matcap:ne,envMap:P,envMapMode:P&&x.mapping,envMapCubeUVHeight:S,aoMap:re,lightMap:ie,bumpMap:ae,normalMap:F,displacementMap:f&&oe,emissiveMap:se,normalMapObjectSpace:F&&a.normalMapType===1,normalMapTangentSpace:F&&a.normalMapType===0,metalnessMap:ce,roughnessMap:le,anisotropy:I,anisotropyMap:me,clearcoat:ue,clearcoatMap:L,clearcoatNormalMap:he,clearcoatRoughnessMap:ge,iridescence:de,iridescenceMap:R,iridescenceThicknessMap:z,sheen:fe,sheenColorMap:B,sheenRoughnessMap:V,specularMap:_e,specularColorMap:ve,specularIntensityMap:ye,transmission:pe,transmissionMap:be,thicknessMap:xe,gradientMap:Se,opaque:a.transparent===!1&&a.blending===1,alphaMap:Ce,alphaTest:H,alphaHash:we,combine:a.combine,mapUv:N&&h(a.map.channel),aoMapUv:re&&h(a.aoMap.channel),lightMapUv:ie&&h(a.lightMap.channel),bumpMapUv:ae&&h(a.bumpMap.channel),normalMapUv:F&&h(a.normalMap.channel),displacementMapUv:oe&&h(a.displacementMap.channel),emissiveMapUv:se&&h(a.emissiveMap.channel),metalnessMapUv:ce&&h(a.metalnessMap.channel),roughnessMapUv:le&&h(a.roughnessMap.channel),anisotropyMapUv:me&&h(a.anisotropyMap.channel),clearcoatMapUv:L&&h(a.clearcoatMap.channel),clearcoatNormalMapUv:he&&h(a.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ge&&h(a.clearcoatRoughnessMap.channel),iridescenceMapUv:R&&h(a.iridescenceMap.channel),iridescenceThicknessMapUv:z&&h(a.iridescenceThicknessMap.channel),sheenColorMapUv:B&&h(a.sheenColorMap.channel),sheenRoughnessMapUv:V&&h(a.sheenRoughnessMap.channel),specularMapUv:_e&&h(a.specularMap.channel),specularColorMapUv:ve&&h(a.specularColorMap.channel),specularIntensityMapUv:ye&&h(a.specularIntensityMap.channel),transmissionMapUv:be&&h(a.transmissionMap.channel),thicknessMapUv:xe&&h(a.thicknessMap.channel),alphaMapUv:Ce&&h(a.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(F||I),vertexColors:a.vertexColors,vertexAlphas:a.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,vertexUv1s:W,vertexUv2s:Te,vertexUv3s:Ee,pointsUvs:_.isPoints===!0&&!!y.attributes.uv&&(N||Ce),fog:!!v,useFog:a.fog===!0,fogExp2:v&&v.isFogExp2,flatShading:a.flatShading===!0,sizeAttenuation:a.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:_.isSkinnedMesh===!0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbes:s.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:a.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:De,useLegacyLights:e._useLegacyLights,decodeVideoTexture:N&&a.map.isVideoTexture===!0&&G.getTransfer(a.map.colorSpace)===`srgb`,premultipliedAlpha:a.premultipliedAlpha,doubleSided:a.side===2,flipSided:a.side===1,useDepthPacking:a.depthPacking>=0,depthPacking:a.depthPacking||0,index0AttributeName:a.index0AttributeName,extensionDerivatives:U&&a.extensions.derivatives===!0,extensionFragDepth:U&&a.extensions.fragDepth===!0,extensionDrawBuffers:U&&a.extensions.drawBuffers===!0,extensionShaderTextureLOD:U&&a.extensions.shaderTextureLOD===!0,rendererExtensionFragDepth:u||r.has(`EXT_frag_depth`),rendererExtensionDrawBuffers:u||r.has(`WEBGL_draw_buffers`),rendererExtensionShaderTextureLod:u||r.has(`EXT_shader_texture_lod`),rendererExtensionParallelShaderCompile:r.has(`KHR_parallel_shader_compile`),customProgramCacheKey:a.customProgramCacheKey()}}function _(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(v(n,t),y(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function v(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapCubeUVHeight),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.morphAttributeCount),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function y(e,t){s.disableAll(),t.isWebGL2&&s.enable(0),t.supportsVertexTextures&&s.enable(1),t.instancing&&s.enable(2),t.instancingColor&&s.enable(3),t.matcap&&s.enable(4),t.envMap&&s.enable(5),t.normalMapObjectSpace&&s.enable(6),t.normalMapTangentSpace&&s.enable(7),t.clearcoat&&s.enable(8),t.iridescence&&s.enable(9),t.alphaTest&&s.enable(10),t.vertexColors&&s.enable(11),t.vertexAlphas&&s.enable(12),t.vertexUv1s&&s.enable(13),t.vertexUv2s&&s.enable(14),t.vertexUv3s&&s.enable(15),t.vertexTangents&&s.enable(16),t.anisotropy&&s.enable(17),t.alphaHash&&s.enable(18),t.batching&&s.enable(19),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.skinning&&s.enable(4),t.morphTargets&&s.enable(5),t.morphNormals&&s.enable(6),t.morphColors&&s.enable(7),t.premultipliedAlpha&&s.enable(8),t.shadowMapEnabled&&s.enable(9),t.useLegacyLights&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),e.push(s.mask)}function b(e){let t=m[e.type],n;if(t){let e=Tr[t];n=ir.clone(e.uniforms)}else n=e.uniforms;return n}function x(t,n){let r;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(t.cacheKey===n){r=t,++r.usedTimes;break}}return r===void 0&&(r=new Ua(e,n,t,a),l.push(r)),r}function S(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),e.destroy()}}function C(e){c.remove(e)}function w(){c.dispose()}return{getParameters:g,getProgramCacheKey:_,getUniforms:b,acquireProgram:x,releaseProgram:S,releaseShaderCache:C,programs:l,dispose:w}}function Ja(){let e=new WeakMap;function t(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function n(t){e.delete(t)}function r(t,n,r){e.get(t)[n]=r}function i(){e=new WeakMap}return{get:t,remove:n,update:r,dispose:i}}function Ya(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.z===t.z?e.id-t.id:e.z-t.z:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Xa(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Za(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(n,r,i,a,o,s){let c=e[t];return c===void 0?(c={id:n.id,object:n,geometry:r,material:i,groupOrder:a,renderOrder:n.renderOrder,z:o,group:s},e[t]=c):(c.id=n.id,c.object=n,c.geometry=r,c.material=i,c.groupOrder=a,c.renderOrder=n.renderOrder,c.z=o,c.group=s),t++,c}function s(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.push(u):a.transparent===!0?i.push(u):n.push(u)}function c(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function l(e,t){n.length>1&&n.sort(e||Ya),r.length>1&&r.sort(t||Xa),i.length>1&&i.sort(t||Xa)}function u(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:s,unshift:c,finish:u,sort:l}}function Qa(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Za,e.set(t,[i])):n>=r.length?(i=new Za,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function $a(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={direction:new K,color:new mn};break;case`SpotLight`:n={position:new K,direction:new K,color:new mn,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new mn,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new mn,groundColor:new mn};break;case`RectAreaLight`:n={color:new mn,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}function eo(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`DirectionalLight`:n={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`SpotLight`:n={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U};break;case`PointLight`:n={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new U,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var to=0;function no(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function ro(e,t){let n=new $a,r=eo(),i={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)i.probe.push(new K);let a=new K,o=new Tt,s=new Tt;function c(a,o){let s=0,c=0,l=0;for(let e=0;e<9;e++)i.probe[e].set(0,0,0);let u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;a.sort(no);let x=o===!0?Math.PI:1;for(let e=0,t=a.length;e<t;e++){let t=a[e],o=t.color,S=t.intensity,C=t.distance,w=t.shadow&&t.shadow.map?t.shadow.map.texture:null;if(t.isAmbientLight)s+=o.r*S*x,c+=o.g*S*x,l+=o.b*S*x;else if(t.isLightProbe){for(let e=0;e<9;e++)i.probe[e].addScaledVector(t.sh.coefficients[e],S);b++}else if(t.isDirectionalLight){let e=n.get(t);if(e.color.copy(t.color).multiplyScalar(t.intensity*x),t.castShadow){let e=t.shadow,n=r.get(t);n.shadowBias=e.bias,n.shadowNormalBias=e.normalBias,n.shadowRadius=e.radius,n.shadowMapSize=e.mapSize,i.directionalShadow[u]=n,i.directionalShadowMap[u]=w,i.directionalShadowMatrix[u]=t.shadow.matrix,h++}i.directional[u]=e,u++}else if(t.isSpotLight){let e=n.get(t);e.position.setFromMatrixPosition(t.matrixWorld),e.color.copy(o).multiplyScalar(S*x),e.distance=C,e.coneCos=Math.cos(t.angle),e.penumbraCos=Math.cos(t.angle*(1-t.penumbra)),e.decay=t.decay,i.spot[f]=e;let a=t.shadow;if(t.map&&(i.spotLightMap[v]=t.map,v++,a.updateMatrices(t),t.castShadow&&y++),i.spotLightMatrix[f]=a.matrix,t.castShadow){let e=r.get(t);e.shadowBias=a.bias,e.shadowNormalBias=a.normalBias,e.shadowRadius=a.radius,e.shadowMapSize=a.mapSize,i.spotShadow[f]=e,i.spotShadowMap[f]=w,_++}f++}else if(t.isRectAreaLight){let e=n.get(t);e.color.copy(o).multiplyScalar(S),e.halfWidth.set(t.width*.5,0,0),e.halfHeight.set(0,t.height*.5,0),i.rectArea[p]=e,p++}else if(t.isPointLight){let e=n.get(t);if(e.color.copy(t.color).multiplyScalar(t.intensity*x),e.distance=t.distance,e.decay=t.decay,t.castShadow){let e=t.shadow,n=r.get(t);n.shadowBias=e.bias,n.shadowNormalBias=e.normalBias,n.shadowRadius=e.radius,n.shadowMapSize=e.mapSize,n.shadowCameraNear=e.camera.near,n.shadowCameraFar=e.camera.far,i.pointShadow[d]=n,i.pointShadowMap[d]=w,i.pointShadowMatrix[d]=t.shadow.matrix,g++}i.point[d]=e,d++}else if(t.isHemisphereLight){let e=n.get(t);e.skyColor.copy(t.color).multiplyScalar(S*x),e.groundColor.copy(t.groundColor).multiplyScalar(S*x),i.hemi[m]=e,m++}}p>0&&(t.isWebGL2||e.has(`OES_texture_float_linear`)===!0?(i.rectAreaLTC1=J.LTC_FLOAT_1,i.rectAreaLTC2=J.LTC_FLOAT_2):e.has(`OES_texture_half_float_linear`)===!0?(i.rectAreaLTC1=J.LTC_HALF_1,i.rectAreaLTC2=J.LTC_HALF_2):console.error(`THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.`)),i.ambient[0]=s,i.ambient[1]=c,i.ambient[2]=l;let S=i.hash;(S.directionalLength!==u||S.pointLength!==d||S.spotLength!==f||S.rectAreaLength!==p||S.hemiLength!==m||S.numDirectionalShadows!==h||S.numPointShadows!==g||S.numSpotShadows!==_||S.numSpotMaps!==v||S.numLightProbes!==b)&&(i.directional.length=u,i.spot.length=f,i.rectArea.length=p,i.point.length=d,i.hemi.length=m,i.directionalShadow.length=h,i.directionalShadowMap.length=h,i.pointShadow.length=g,i.pointShadowMap.length=g,i.spotShadow.length=_,i.spotShadowMap.length=_,i.directionalShadowMatrix.length=h,i.pointShadowMatrix.length=g,i.spotLightMatrix.length=_+v-y,i.spotLightMap.length=v,i.numSpotLightShadowsWithMaps=y,i.numLightProbes=b,S.directionalLength=u,S.pointLength=d,S.spotLength=f,S.rectAreaLength=p,S.hemiLength=m,S.numDirectionalShadows=h,S.numPointShadows=g,S.numSpotShadows=_,S.numSpotMaps=v,S.numLightProbes=b,i.version=to++)}function l(e,t){let n=0,r=0,c=0,l=0,u=0,d=t.matrixWorldInverse;for(let t=0,f=e.length;t<f;t++){let f=e[t];if(f.isDirectionalLight){let e=i.directional[n];e.direction.setFromMatrixPosition(f.matrixWorld),a.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(a),e.direction.transformDirection(d),n++}else if(f.isSpotLight){let e=i.spot[c];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),e.direction.setFromMatrixPosition(f.matrixWorld),a.setFromMatrixPosition(f.target.matrixWorld),e.direction.sub(a),e.direction.transformDirection(d),c++}else if(f.isRectAreaLight){let e=i.rectArea[l];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),s.identity(),o.copy(f.matrixWorld),o.premultiply(d),s.extractRotation(o),e.halfWidth.set(f.width*.5,0,0),e.halfHeight.set(0,f.height*.5,0),e.halfWidth.applyMatrix4(s),e.halfHeight.applyMatrix4(s),l++}else if(f.isPointLight){let e=i.point[r];e.position.setFromMatrixPosition(f.matrixWorld),e.position.applyMatrix4(d),r++}else if(f.isHemisphereLight){let e=i.hemi[u];e.direction.setFromMatrixPosition(f.matrixWorld),e.direction.transformDirection(d),u++}}}return{setup:c,setupView:l,state:i}}function io(e,t){let n=new ro(e,t),r=[],i=[];function a(){r.length=0,i.length=0}function o(e){r.push(e)}function s(e){i.push(e)}function c(e){n.setup(r,e)}function l(e){n.setupView(r,e)}return{init:a,state:{lightsArray:r,shadowsArray:i,lights:n},setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function ao(e,t){let n=new WeakMap;function r(r,i=0){let a=n.get(r),o;return a===void 0?(o=new io(e,t),n.set(r,[o])):i>=a.length?(o=new io(e,t),a.push(o)):o=a[i],o}function i(){n=new WeakMap}return{get:r,dispose:i}}var oo=class extends _n{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=D,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},so=class extends _n{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}},co=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,lo=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function uo(e,t,n){let r=new xr,i=new U,o=new U,s=new We,c=new oo({depthPacking:O}),l=new so,u={},d=n.maxTextureSize,f={0:1,1:0,2:2},p=new sr({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new U},radius:{value:4}},vertexShader:co,fragmentShader:lo}),m=p.clone();m.defines.HORIZONTAL_PASS=1;let h=new Mn;h.setAttribute(`position`,new xn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new Xn(h,p),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let v=this.type;this.render=function(t,n,c){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||t.length===0)return;let l=e.getRenderTarget(),u=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.state;p.setBlending(0),p.buffers.color.setClear(1,1,1,1),p.buffers.depth.setTest(!0),p.setScissorTest(!1);let m=v!==3&&this.type===3,h=v===3&&this.type!==3;for(let l=0,u=t.length;l<u;l++){let u=t[l],f=u.shadow;if(f===void 0){console.warn(`THREE.WebGLShadowMap:`,u,`has no shadow.`);continue}if(f.autoUpdate===!1&&f.needsUpdate===!1)continue;i.copy(f.mapSize);let g=f.getFrameExtents();if(i.multiply(g),o.copy(f.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(o.x=Math.floor(d/g.x),i.x=o.x*g.x,f.mapSize.x=o.x),i.y>d&&(o.y=Math.floor(d/g.y),i.y=o.y*g.y,f.mapSize.y=o.y)),f.map===null||m===!0||h===!0){let e=this.type===3?{}:{minFilter:a,magFilter:a};f.map!==null&&f.map.dispose(),f.map=new Ke(i.x,i.y,e),f.map.texture.name=u.name+`.shadowMap`,f.camera.updateProjectionMatrix()}e.setRenderTarget(f.map),e.clear();let _=f.getViewportCount();for(let e=0;e<_;e++){let t=f.getViewport(e);s.set(o.x*t.x,o.y*t.y,o.x*t.z,o.y*t.w),p.viewport(s),f.updateMatrices(u,e),r=f.getFrustum(),x(n,c,f.camera,u,this.type)}f.isPointLightShadow!==!0&&this.type===3&&y(f,c),f.needsUpdate=!1}v=this.type,_.needsUpdate=!1,e.setRenderTarget(l,u,f)};function y(n,r){let a=t.update(g);p.defines.VSM_SAMPLES!==n.blurSamples&&(p.defines.VSM_SAMPLES=n.blurSamples,m.defines.VSM_SAMPLES=n.blurSamples,p.needsUpdate=!0,m.needsUpdate=!0),n.mapPass===null&&(n.mapPass=new Ke(i.x,i.y)),p.uniforms.shadow_pass.value=n.map.texture,p.uniforms.resolution.value=n.mapSize,p.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,p,g,null),m.uniforms.shadow_pass.value=n.mapPass.texture,m.uniforms.resolution.value=n.mapSize,m.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,m,g,null)}function b(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?l:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0){let e=a.uuid,t=n.uuid,r=u[e];r===void 0&&(r={},u[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?f[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function x(n,i,a,o,s){if(n.visible===!1)return;if(n.layers.test(i.layers)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&s===3)&&(!n.frustumCulled||r.intersectsObject(n))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),c=n.material;if(Array.isArray(c)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=c[u.materialIndex];if(d&&d.visible){let t=b(n,d,o,s);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(c.visible){let t=b(n,c,o,s);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let c=n.children;for(let e=0,t=c.length;e<t;e++)x(c[e],i,a,o,s)}}function fo(e,t,n){let r=n.isWebGL2;function i(){let t=!1,n=new We,r=null,i=new We(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function a(){let t=!1,n=null,r=null,i=null;return{setTest:function(t){t?le(e.DEPTH_TEST):I(e.DEPTH_TEST)},setMask:function(r){n!==r&&!t&&(e.depthMask(r),n=r)},setFunc:function(t){if(r!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}r=t}},setLocked:function(e){t=e},setClear:function(t){i!==t&&(e.clearDepth(t),i=t)},reset:function(){t=!1,n=null,r=null,i=null}}}function o(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?le(e.STENCIL_TEST):I(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let s=new i,c=new a,l=new o,u=new WeakMap,d=new WeakMap,f={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new mn(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,ee=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),te=!1,N=0,ne=e.getParameter(e.VERSION);ne.indexOf(`WebGL`)===-1?ne.indexOf(`OpenGL ES`)!==-1&&(N=parseFloat(/^OpenGL ES (\d)/.exec(ne)[1]),te=N>=2):(N=parseFloat(/^WebGL (\d)/.exec(ne)[1]),te=N>=1);let P=null,re={},ie=e.getParameter(e.SCISSOR_BOX),ae=e.getParameter(e.VIEWPORT),F=new We().fromArray(ie),oe=new We().fromArray(ae);function se(t,n,i,a){let o=new Uint8Array(4),s=e.createTexture();e.bindTexture(t,s),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let s=0;s<i;s++)r&&(t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY)?e.texImage3D(n,0,e.RGBA,1,1,a,0,e.RGBA,e.UNSIGNED_BYTE,o):e.texImage2D(n+s,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,o);return s}let ce={};ce[e.TEXTURE_2D]=se(e.TEXTURE_2D,e.TEXTURE_2D,1),ce[e.TEXTURE_CUBE_MAP]=se(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),r&&(ce[e.TEXTURE_2D_ARRAY]=se(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ce[e.TEXTURE_3D]=se(e.TEXTURE_3D,e.TEXTURE_3D,1,1)),s.setClear(0,0,0,1),c.setClear(1),l.setClear(0),le(e.DEPTH_TEST),c.setFunc(3),ge(!1),R(1),le(e.CULL_FACE),L(0);function le(t){f[t]!==!0&&(e.enable(t),f[t]=!0)}function I(t){f[t]!==!1&&(e.disable(t),f[t]=!1)}function ue(t,n){return p[t]!==n&&(e.bindFramebuffer(t,n),p[t]=n,r&&(t===e.DRAW_FRAMEBUFFER&&(p[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(p[e.DRAW_FRAMEBUFFER]=n)),!0)}function de(r,i){let a=h,o=!1;if(r){if(a=m.get(i),a===void 0&&(a=[],m.set(i,a)),r.isWebGLMultipleRenderTargets){let t=r.texture;if(a.length!==t.length||a[0]!==e.COLOR_ATTACHMENT0){for(let n=0,r=t.length;n<r;n++)a[n]=e.COLOR_ATTACHMENT0+n;a.length=t.length,o=!0}}else a[0]!==e.COLOR_ATTACHMENT0&&(a[0]=e.COLOR_ATTACHMENT0,o=!0)}else a[0]!==e.BACK&&(a[0]=e.BACK,o=!0);o&&(n.isWebGL2?e.drawBuffers(a):t.get(`WEBGL_draw_buffers`).drawBuffersWEBGL(a))}function fe(t){return g!==t&&(e.useProgram(t),g=t,!0)}let pe={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};if(r)pe[103]=e.MIN,pe[104]=e.MAX;else{let e=t.get(`EXT_blend_minmax`);e!==null&&(pe[103]=e.MIN_EXT,pe[104]=e.MAX_EXT)}let me={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function L(t,n,r,i,a,o,s,c,l,u){if(t===0){_===!0&&(I(e.BLEND),_=!1);return}if(_===!1&&(le(e.BLEND),_=!0),t!==5){if(t!==v||u!==D){if((y!==100||S!==100)&&(e.blendEquation(e.FUNC_ADD),y=100,S=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.SRC_ALPHA);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.SRC_ALPHA,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFunc(e.ZERO,e.SRC_COLOR);break;default:console.error(`THREE.WebGLState: Invalid blending: `,t)}b=null,x=null,C=null,w=null,T.set(0,0,0),E=0,v=t,D=u}return}a||=n,o||=r,s||=i,(n!==y||a!==S)&&(e.blendEquationSeparate(pe[n],pe[a]),y=n,S=a),(r!==b||i!==x||o!==C||s!==w)&&(e.blendFuncSeparate(me[r],me[i],me[o],me[s]),b=r,x=i,C=o,w=s),(c.equals(T)===!1||l!==E)&&(e.blendColor(c.r,c.g,c.b,l),T.copy(c),E=l),v=t,D=!1}function he(t,n){t.side===2?I(e.CULL_FACE):le(e.CULL_FACE);let r=t.side===1;n&&(r=!r),ge(r),t.blending===1&&t.transparent===!1?L(0):L(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),c.setFunc(t.depthFunc),c.setTest(t.depthTest),c.setMask(t.depthWrite),s.setMask(t.colorWrite);let i=t.stencilWrite;l.setTest(i),i&&(l.setMask(t.stencilWriteMask),l.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),l.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),B(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?le(e.SAMPLE_ALPHA_TO_COVERAGE):I(e.SAMPLE_ALPHA_TO_COVERAGE)}function ge(t){O!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),O=t)}function R(t){t===0?I(e.CULL_FACE):(le(e.CULL_FACE),t!==k&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),k=t}function z(t){t!==A&&(te&&e.lineWidth(t),A=t)}function B(t,n,r){t?(le(e.POLYGON_OFFSET_FILL),(j!==n||ee!==r)&&(e.polygonOffset(n,r),j=n,ee=r)):I(e.POLYGON_OFFSET_FILL)}function V(t){t?le(e.SCISSOR_TEST):I(e.SCISSOR_TEST)}function _e(t){t===void 0&&(t=e.TEXTURE0+M-1),P!==t&&(e.activeTexture(t),P=t)}function ve(t,n,r){r===void 0&&(r=P===null?e.TEXTURE0+M-1:P);let i=re[r];i===void 0&&(i={type:void 0,texture:void 0},re[r]=i),(i.type!==t||i.texture!==n)&&(P!==r&&(e.activeTexture(r),P=r),e.bindTexture(t,n||ce[t]),i.type=t,i.texture=n)}function ye(){let t=re[P];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function be(){try{e.compressedTexImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function xe(){try{e.compressedTexImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Se(){try{e.texSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Ce(){try{e.texSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function H(){try{e.compressedTexSubImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function we(){try{e.compressedTexSubImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function U(){try{e.texStorage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function W(){try{e.texStorage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Te(){try{e.texImage2D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function Ee(){try{e.texImage3D.apply(e,arguments)}catch(e){console.error(`THREE.WebGLState:`,e)}}function De(t){F.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),F.copy(t))}function Oe(t){oe.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),oe.copy(t))}function ke(t,n){let r=d.get(n);r===void 0&&(r=new WeakMap,d.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),r.set(t,i))}function Ae(t,n){let r=d.get(n).get(t);u.get(n)!==r&&(e.uniformBlockBinding(n,r,t.__bindingPointIndex),u.set(n,r))}function je(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),e.clearDepth(1),e.stencilMask(4294967295),e.stencilFunc(e.ALWAYS,0,4294967295),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),r===!0&&(e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null)),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),f={},P=null,re={},p={},m=new WeakMap,h=[],g=null,_=!1,v=null,y=null,b=null,x=null,S=null,C=null,w=null,T=new mn(0,0,0),E=0,D=!1,O=null,k=null,A=null,j=null,ee=null,F.set(0,0,e.canvas.width,e.canvas.height),oe.set(0,0,e.canvas.width,e.canvas.height),s.reset(),c.reset(),l.reset()}return{buffers:{color:s,depth:c,stencil:l},enable:le,disable:I,bindFramebuffer:ue,drawBuffers:de,useProgram:fe,setBlending:L,setMaterial:he,setFlipSided:ge,setCullFace:R,setLineWidth:z,setPolygonOffset:B,setScissorTest:V,activeTexture:_e,bindTexture:ve,unbindTexture:ye,compressedTexImage2D:be,compressedTexImage3D:xe,texImage2D:Te,texImage3D:Ee,updateUBOMapping:ke,uniformBlockBinding:Ae,texStorage2D:U,texStorage3D:W,texSubImage2D:Se,texSubImage3D:Ce,compressedTexSubImage2D:H,compressedTexSubImage3D:we,scissor:De,viewport:Oe,reset:je}}function po(e,t,d,p,m,g,_){let v=m.isWebGL2,y=m.maxTextures,b=m.maxCubemapSize,x=m.maxTextureSize,S=m.maxSamples,C=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,w=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),T=new WeakMap,E,D=new WeakMap,O=!1;try{O=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function k(e,t){return O?new OffscreenCanvas(e,t):De(`canvas`)}function A(e,t,n,r){let i=1;if((e.width>r||e.height>r)&&(i=r/Math.max(e.width,e.height)),i<1||t===!0){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let r=t?xe:Math.floor,a=r(i*e.width),o=r(i*e.height);E===void 0&&(E=k(a,o));let s=n?k(a,o):E;return s.width=a,s.height=o,s.getContext(`2d`).drawImage(e,0,0,a,o),console.warn(`THREE.WebGLRenderer: Texture has been resized from (`+e.width+`x`+e.height+`) to (`+a+`x`+o+`).`),s}return`data`in e&&console.warn(`THREE.WebGLRenderer: Image in DataTexture is too big (`+e.width+`x`+e.height+`).`),e}return e}function j(e){return ye(e.width)&&ye(e.height)}function ee(e){return v?!1:e.wrapS!==1001||e.wrapT!==1001||e.minFilter!==1003&&e.minFilter!==1006}function te(e,t){return e.generateMipmaps&&t&&e.minFilter!==1003&&e.minFilter!==1006}function N(t){e.generateMipmap(t)}function ne(n,r,i,a,o=!1){if(v===!1)return r;if(n!==null){if(e[n]!==void 0)return e[n];console.warn(`THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let s=r;if(r===e.RED&&(i===e.FLOAT&&(s=e.R32F),i===e.HALF_FLOAT&&(s=e.R16F),i===e.UNSIGNED_BYTE&&(s=e.R8)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(s=e.R8UI),i===e.UNSIGNED_SHORT&&(s=e.R16UI),i===e.UNSIGNED_INT&&(s=e.R32UI),i===e.BYTE&&(s=e.R8I),i===e.SHORT&&(s=e.R16I),i===e.INT&&(s=e.R32I)),r===e.RG&&(i===e.FLOAT&&(s=e.RG32F),i===e.HALF_FLOAT&&(s=e.RG16F),i===e.UNSIGNED_BYTE&&(s=e.RG8)),r===e.RGBA){let t=o?M:G.getTransfer(a);i===e.FLOAT&&(s=e.RGBA32F),i===e.HALF_FLOAT&&(s=e.RGBA16F),i===e.UNSIGNED_BYTE&&(s=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT_4_4_4_4&&(s=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(s=e.RGB5_A1)}return(s===e.R16F||s===e.R32F||s===e.RG16F||s===e.RG32F||s===e.RGBA16F||s===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),s}function P(e,t,n){return te(e,n)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps!==void 0&&e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function ie(t){return t===1003||t===1004||t===1005?e.NEAREST:e.LINEAR}function ae(e){let t=e.target;t.removeEventListener(`dispose`,ae),oe(t),t.isVideoTexture&&T.delete(t)}function F(e){let t=e.target;t.removeEventListener(`dispose`,F),ce(t)}function oe(e){let t=p.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=D.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&se(e),Object.keys(r).length===0&&D.delete(n)}p.remove(e)}function se(t){let n=p.get(t);e.deleteTexture(n.__webglTexture);let r=t.source,i=D.get(r);delete i[n.__cacheKey],_.memory.textures--}function ce(t){let n=t.texture,r=p.get(t),i=p.get(n);if(i.__webglTexture!==void 0&&(e.deleteTexture(i.__webglTexture),_.memory.textures--),t.depthTexture&&t.depthTexture.dispose(),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(r.__webglFramebuffer[t]))for(let n=0;n<r.__webglFramebuffer[t].length;n++)e.deleteFramebuffer(r.__webglFramebuffer[t][n]);else e.deleteFramebuffer(r.__webglFramebuffer[t]);r.__webglDepthbuffer&&e.deleteRenderbuffer(r.__webglDepthbuffer[t])}else{if(Array.isArray(r.__webglFramebuffer))for(let t=0;t<r.__webglFramebuffer.length;t++)e.deleteFramebuffer(r.__webglFramebuffer[t]);else e.deleteFramebuffer(r.__webglFramebuffer);if(r.__webglDepthbuffer&&e.deleteRenderbuffer(r.__webglDepthbuffer),r.__webglMultisampledFramebuffer&&e.deleteFramebuffer(r.__webglMultisampledFramebuffer),r.__webglColorRenderbuffer)for(let t=0;t<r.__webglColorRenderbuffer.length;t++)r.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(r.__webglColorRenderbuffer[t]);r.__webglDepthRenderbuffer&&e.deleteRenderbuffer(r.__webglDepthRenderbuffer)}if(t.isWebGLMultipleRenderTargets)for(let t=0,r=n.length;t<r;t++){let r=p.get(n[t]);r.__webglTexture&&(e.deleteTexture(r.__webglTexture),_.memory.textures--),p.remove(n[t])}p.remove(n),p.remove(t)}let le=0;function I(){le=0}function ue(){let e=le;return e>=y&&console.warn(`THREE.WebGLTextures: Trying to use `+e+` texture units while this GPU supports only `+y),le+=1,e}function de(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function fe(t,n){let r=p.get(t);if(t.isVideoTexture&&Oe(t),t.isRenderTargetTexture===!1&&t.version>0&&r.__version!==t.version){let e=t.image;if(e===null)console.warn(`THREE.WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)console.warn(`THREE.WebGLRenderer: Texture marked for update but image is incomplete`);else{V(r,t,n);return}}d.bindTexture(e.TEXTURE_2D,r.__webglTexture,e.TEXTURE0+n)}function pe(t,n){let r=p.get(t);if(t.version>0&&r.__version!==t.version){V(r,t,n);return}d.bindTexture(e.TEXTURE_2D_ARRAY,r.__webglTexture,e.TEXTURE0+n)}function me(t,n){let r=p.get(t);if(t.version>0&&r.__version!==t.version){V(r,t,n);return}d.bindTexture(e.TEXTURE_3D,r.__webglTexture,e.TEXTURE0+n)}function L(t,n){let r=p.get(t);if(t.version>0&&r.__version!==t.version){_e(r,t,n);return}d.bindTexture(e.TEXTURE_CUBE_MAP,r.__webglTexture,e.TEXTURE0+n)}let he={[n]:e.REPEAT,[r]:e.CLAMP_TO_EDGE,[i]:e.MIRRORED_REPEAT},ge={[a]:e.NEAREST,[o]:e.NEAREST_MIPMAP_NEAREST,[s]:e.NEAREST_MIPMAP_LINEAR,[c]:e.LINEAR,[l]:e.LINEAR_MIPMAP_NEAREST,[u]:e.LINEAR_MIPMAP_LINEAR},R={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function z(n,r,i){if(i?(e.texParameteri(n,e.TEXTURE_WRAP_S,he[r.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,he[r.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,he[r.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ge[r.magFilter]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ge[r.minFilter])):(e.texParameteri(n,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(n,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,e.CLAMP_TO_EDGE),(r.wrapS!==1001||r.wrapT!==1001)&&console.warn(`THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping.`),e.texParameteri(n,e.TEXTURE_MAG_FILTER,ie(r.magFilter)),e.texParameteri(n,e.TEXTURE_MIN_FILTER,ie(r.minFilter)),r.minFilter!==1003&&r.minFilter!==1006&&console.warn(`THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.`)),r.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,R[r.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){let i=t.get(`EXT_texture_filter_anisotropic`);if(r.magFilter===1003||r.minFilter!==1005&&r.minFilter!==1008||r.type===1015&&t.has(`OES_texture_float_linear`)===!1||v===!1&&r.type===1016&&t.has(`OES_texture_half_float_linear`)===!1)return;(r.anisotropy>1||p.get(r).__currentAnisotropy)&&(e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(r.anisotropy,m.getMaxAnisotropy())),p.get(r).__currentAnisotropy=r.anisotropy)}}function B(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ae));let i=n.source,a=D.get(i);a===void 0&&(a={},D.set(i,a));let o=de(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},_.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&se(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function V(t,n,r){let i=e.TEXTURE_2D;(n.isDataArrayTexture||n.isCompressedArrayTexture)&&(i=e.TEXTURE_2D_ARRAY),n.isData3DTexture&&(i=e.TEXTURE_3D);let a=B(t,n),o=n.source;d.bindTexture(i,t.__webglTexture,e.TEXTURE0+r);let s=p.get(o);if(o.version!==s.__version||a===!0){d.activeTexture(e.TEXTURE0+r);let t=G.getPrimaries(G.workingColorSpace),c=n.colorSpace===``?null:G.getPrimaries(n.colorSpace),l=n.colorSpace===``||t===c?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let u=ee(n)&&j(n.image)===!1,p=A(n.image,u,!1,x);p=ke(n,p);let m=j(p)||v,_=g.convert(n.format,n.colorSpace),y=g.convert(n.type),b=ne(n.internalFormat,_,y,n.colorSpace,n.isVideoTexture);z(i,n,m);let S,C=n.mipmaps,w=v&&n.isVideoTexture!==!0&&b!==36196,T=s.__version===void 0||a===!0,E=P(n,p,m);if(n.isDepthTexture)b=e.DEPTH_COMPONENT,v?b=n.type===1015?e.DEPTH_COMPONENT32F:n.type===1014?e.DEPTH_COMPONENT24:n.type===1020?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT16:n.type===1015&&console.error(`WebGLRenderer: Floating point depth texture requires WebGL2.`),n.format===1026&&b===e.DEPTH_COMPONENT&&n.type!==1012&&n.type!==1014&&(console.warn(`THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture.`),n.type=f,y=g.convert(n.type)),n.format===1027&&b===e.DEPTH_COMPONENT&&(b=e.DEPTH_STENCIL,n.type!==1020&&(console.warn(`THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture.`),n.type=h,y=g.convert(n.type))),T&&(w?d.texStorage2D(e.TEXTURE_2D,1,b,p.width,p.height):d.texImage2D(e.TEXTURE_2D,0,b,p.width,p.height,0,_,y,null));else if(n.isDataTexture){if(C.length>0&&m){w&&T&&d.texStorage2D(e.TEXTURE_2D,E,b,C[0].width,C[0].height);for(let t=0,n=C.length;t<n;t++)S=C[t],w?d.texSubImage2D(e.TEXTURE_2D,t,0,0,S.width,S.height,_,y,S.data):d.texImage2D(e.TEXTURE_2D,t,b,S.width,S.height,0,_,y,S.data);n.generateMipmaps=!1}else w?(T&&d.texStorage2D(e.TEXTURE_2D,E,b,p.width,p.height),d.texSubImage2D(e.TEXTURE_2D,0,0,0,p.width,p.height,_,y,p.data)):d.texImage2D(e.TEXTURE_2D,0,b,p.width,p.height,0,_,y,p.data)}else if(n.isCompressedTexture){if(n.isCompressedArrayTexture){w&&T&&d.texStorage3D(e.TEXTURE_2D_ARRAY,E,b,C[0].width,C[0].height,p.depth);for(let t=0,r=C.length;t<r;t++)S=C[t],n.format===1023?w?d.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,S.width,S.height,p.depth,_,y,S.data):d.texImage3D(e.TEXTURE_2D_ARRAY,t,b,S.width,S.height,p.depth,0,_,y,S.data):_===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):w?d.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,S.width,S.height,p.depth,_,S.data,0,0):d.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,b,S.width,S.height,p.depth,0,S.data,0,0)}else{w&&T&&d.texStorage2D(e.TEXTURE_2D,E,b,C[0].width,C[0].height);for(let t=0,r=C.length;t<r;t++)S=C[t],n.format===1023?w?d.texSubImage2D(e.TEXTURE_2D,t,0,0,S.width,S.height,_,y,S.data):d.texImage2D(e.TEXTURE_2D,t,b,S.width,S.height,0,_,y,S.data):_===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):w?d.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,S.width,S.height,_,S.data):d.compressedTexImage2D(e.TEXTURE_2D,t,b,S.width,S.height,0,S.data)}}else if(n.isDataArrayTexture)w?(T&&d.texStorage3D(e.TEXTURE_2D_ARRAY,E,b,p.width,p.height,p.depth),d.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,p.width,p.height,p.depth,_,y,p.data)):d.texImage3D(e.TEXTURE_2D_ARRAY,0,b,p.width,p.height,p.depth,0,_,y,p.data);else if(n.isData3DTexture)w?(T&&d.texStorage3D(e.TEXTURE_3D,E,b,p.width,p.height,p.depth),d.texSubImage3D(e.TEXTURE_3D,0,0,0,0,p.width,p.height,p.depth,_,y,p.data)):d.texImage3D(e.TEXTURE_3D,0,b,p.width,p.height,p.depth,0,_,y,p.data);else if(n.isFramebufferTexture){if(T){if(w)d.texStorage2D(e.TEXTURE_2D,E,b,p.width,p.height);else{let t=p.width,n=p.height;for(let r=0;r<E;r++)d.texImage2D(e.TEXTURE_2D,r,b,t,n,0,_,y,null),t>>=1,n>>=1}}}else if(C.length>0&&m){w&&T&&d.texStorage2D(e.TEXTURE_2D,E,b,C[0].width,C[0].height);for(let t=0,n=C.length;t<n;t++)S=C[t],w?d.texSubImage2D(e.TEXTURE_2D,t,0,0,_,y,S):d.texImage2D(e.TEXTURE_2D,t,b,_,y,S);n.generateMipmaps=!1}else w?(T&&d.texStorage2D(e.TEXTURE_2D,E,b,p.width,p.height),d.texSubImage2D(e.TEXTURE_2D,0,0,0,_,y,p)):d.texImage2D(e.TEXTURE_2D,0,b,_,y,p);te(n,m)&&N(i),s.__version=o.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function _e(t,n,r){if(n.image.length!==6)return;let i=B(t,n),a=n.source;d.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+r);let o=p.get(a);if(a.version!==o.__version||i===!0){d.activeTexture(e.TEXTURE0+r);let t=G.getPrimaries(G.workingColorSpace),s=n.colorSpace===``?null:G.getPrimaries(n.colorSpace),c=n.colorSpace===``||t===s?e.NONE:e.BROWSER_DEFAULT_WEBGL;e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,n.flipY),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),e.pixelStorei(e.UNPACK_ALIGNMENT,n.unpackAlignment),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,c);let l=n.isCompressedTexture||n.image[0].isCompressedTexture,u=n.image[0]&&n.image[0].isDataTexture,f=[];for(let e=0;e<6;e++)!l&&!u?f[e]=A(n.image[e],!1,!0,b):f[e]=u?n.image[e].image:n.image[e],f[e]=ke(n,f[e]);let p=f[0],m=j(p)||v,h=g.convert(n.format,n.colorSpace),_=g.convert(n.type),y=ne(n.internalFormat,h,_,n.colorSpace),x=v&&n.isVideoTexture!==!0,S=o.__version===void 0||i===!0,C=P(n,p,m);z(e.TEXTURE_CUBE_MAP,n,m);let w;if(l){x&&S&&d.texStorage2D(e.TEXTURE_CUBE_MAP,C,y,p.width,p.height);for(let t=0;t<6;t++){w=f[t].mipmaps;for(let r=0;r<w.length;r++){let i=w[r];n.format===1023?x?d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,h,_,i.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,h,_,i.data):h===null?console.warn(`THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):x?d.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,h,i.data):d.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,i.data)}}}else{w=n.mipmaps,x&&S&&(w.length>0&&C++,d.texStorage2D(e.TEXTURE_CUBE_MAP,C,y,f[0].width,f[0].height));for(let t=0;t<6;t++)if(u){x?d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,f[t].width,f[t].height,h,_,f[t].data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,f[t].width,f[t].height,0,h,_,f[t].data);for(let n=0;n<w.length;n++){let r=w[n].image[t].image;x?d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,r.width,r.height,h,_,r.data):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,y,r.width,r.height,0,h,_,r.data)}}else{x?d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,h,_,f[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,h,_,f[t]);for(let n=0;n<w.length;n++){let r=w[n];x?d.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,0,0,h,_,r.image[t]):d.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,n+1,y,h,_,r.image[t])}}}te(n,m)&&N(e.TEXTURE_CUBE_MAP),o.__version=a.version,n.onUpdate&&n.onUpdate(n)}t.__version=n.version}function ve(t,n,r,i,a,o){let s=g.convert(r.format,r.colorSpace),c=g.convert(r.type),l=ne(r.internalFormat,s,c,r.colorSpace);if(!p.get(n).__hasExternalTextures){let t=Math.max(1,n.width>>o),r=Math.max(1,n.height>>o);a===e.TEXTURE_3D||a===e.TEXTURE_2D_ARRAY?d.texImage3D(a,o,l,t,r,n.depth,0,s,c,null):d.texImage2D(a,o,l,t,r,0,s,c,null)}d.bindFramebuffer(e.FRAMEBUFFER,t),Ee(n)?C.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,i,a,p.get(r).__webglTexture,0,Te(n)):(a===e.TEXTURE_2D||a>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&a<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,i,a,p.get(r).__webglTexture,o),d.bindFramebuffer(e.FRAMEBUFFER,null)}function be(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer&&!n.stencilBuffer){let i=v===!0?e.DEPTH_COMPONENT24:e.DEPTH_COMPONENT16;if(r||Ee(n)){let t=n.depthTexture;t&&t.isDepthTexture&&(t.type===1015?i=e.DEPTH_COMPONENT32F:t.type===1014&&(i=e.DEPTH_COMPONENT24));let r=Te(n);Ee(n)?C.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,r,i,n.width,n.height):e.renderbufferStorageMultisample(e.RENDERBUFFER,r,i,n.width,n.height)}else e.renderbufferStorage(e.RENDERBUFFER,i,n.width,n.height);e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,t)}else if(n.depthBuffer&&n.stencilBuffer){let i=Te(n);r&&Ee(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,i,e.DEPTH24_STENCIL8,n.width,n.height):Ee(n)?C.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,i,e.DEPTH24_STENCIL8,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_STENCIL,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.RENDERBUFFER,t)}else{let t=n.isWebGLMultipleRenderTargets===!0?n.texture:[n.texture];for(let i=0;i<t.length;i++){let a=t[i],o=g.convert(a.format,a.colorSpace),s=g.convert(a.type),c=ne(a.internalFormat,o,s,a.colorSpace),l=Te(n);r&&Ee(n)===!1?e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,n.width,n.height):Ee(n)?C.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,l,c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function Se(t,n){if(n&&n.isWebGLCubeRenderTarget)throw Error(`Depth Texture with cube render targets is not supported`);if(d.bindFramebuffer(e.FRAMEBUFFER,t),!(n.depthTexture&&n.depthTexture.isDepthTexture))throw Error(`renderTarget.depthTexture must be an instance of THREE.DepthTexture`);(!p.get(n.depthTexture).__webglTexture||n.depthTexture.image.width!==n.width||n.depthTexture.image.height!==n.height)&&(n.depthTexture.image.width=n.width,n.depthTexture.image.height=n.height,n.depthTexture.needsUpdate=!0),fe(n.depthTexture,0);let r=p.get(n.depthTexture).__webglTexture,i=Te(n);if(n.depthTexture.format===1026)Ee(n)?C.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,r,0,i):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,r,0);else if(n.depthTexture.format===1027)Ee(n)?C.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,r,0,i):e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_STENCIL_ATTACHMENT,e.TEXTURE_2D,r,0);else throw Error(`Unknown depthTexture format`)}function Ce(t){let n=p.get(t),r=t.isWebGLCubeRenderTarget===!0;if(t.depthTexture&&!n.__autoAllocateDepthBuffer){if(r)throw Error(`target.depthTexture not supported in Cube render targets`);Se(n.__webglFramebuffer,t)}else if(r){n.__webglDepthbuffer=[];for(let r=0;r<6;r++)d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer[r]),n.__webglDepthbuffer[r]=e.createRenderbuffer(),be(n.__webglDepthbuffer[r],t,!1)}else d.bindFramebuffer(e.FRAMEBUFFER,n.__webglFramebuffer),n.__webglDepthbuffer=e.createRenderbuffer(),be(n.__webglDepthbuffer,t,!1);d.bindFramebuffer(e.FRAMEBUFFER,null)}function H(t,n,r){let i=p.get(t);n!==void 0&&ve(i.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),r!==void 0&&Ce(t)}function we(t){let n=t.texture,r=p.get(t),i=p.get(n);t.addEventListener(`dispose`,F),t.isWebGLMultipleRenderTargets!==!0&&(i.__webglTexture===void 0&&(i.__webglTexture=e.createTexture()),i.__version=n.version,_.memory.textures++);let a=t.isWebGLCubeRenderTarget===!0,o=t.isWebGLMultipleRenderTargets===!0,s=j(t)||v;if(a){r.__webglFramebuffer=[];for(let t=0;t<6;t++)if(v&&n.mipmaps&&n.mipmaps.length>0){r.__webglFramebuffer[t]=[];for(let i=0;i<n.mipmaps.length;i++)r.__webglFramebuffer[t][i]=e.createFramebuffer()}else r.__webglFramebuffer[t]=e.createFramebuffer()}else{if(v&&n.mipmaps&&n.mipmaps.length>0){r.__webglFramebuffer=[];for(let t=0;t<n.mipmaps.length;t++)r.__webglFramebuffer[t]=e.createFramebuffer()}else r.__webglFramebuffer=e.createFramebuffer();if(o){if(m.drawBuffers){let n=t.texture;for(let t=0,r=n.length;t<r;t++){let r=p.get(n[t]);r.__webglTexture===void 0&&(r.__webglTexture=e.createTexture(),_.memory.textures++)}}else console.warn(`THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.`)}if(v&&t.samples>0&&Ee(t)===!1){let i=o?n:[n];r.__webglMultisampledFramebuffer=e.createFramebuffer(),r.__webglColorRenderbuffer=[],d.bindFramebuffer(e.FRAMEBUFFER,r.__webglMultisampledFramebuffer);for(let n=0;n<i.length;n++){let a=i[n];r.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,r.__webglColorRenderbuffer[n]);let o=g.convert(a.format,a.colorSpace),s=g.convert(a.type),c=ne(a.internalFormat,o,s,a.colorSpace,t.isXRRenderTarget===!0),l=Te(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,r.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(r.__webglDepthRenderbuffer=e.createRenderbuffer(),be(r.__webglDepthRenderbuffer,t,!0)),d.bindFramebuffer(e.FRAMEBUFFER,null)}}if(a){d.bindTexture(e.TEXTURE_CUBE_MAP,i.__webglTexture),z(e.TEXTURE_CUBE_MAP,n,s);for(let i=0;i<6;i++)if(v&&n.mipmaps&&n.mipmaps.length>0)for(let a=0;a<n.mipmaps.length;a++)ve(r.__webglFramebuffer[i][a],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,a);else ve(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+i,0);te(n,s)&&N(e.TEXTURE_CUBE_MAP),d.unbindTexture()}else if(o){let n=t.texture;for(let i=0,a=n.length;i<a;i++){let a=n[i],o=p.get(a);d.bindTexture(e.TEXTURE_2D,o.__webglTexture),z(e.TEXTURE_2D,a,s),ve(r.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,e.TEXTURE_2D,0),te(a,s)&&N(e.TEXTURE_2D)}d.unbindTexture()}else{let a=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(v?a=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY:console.error(`THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.`)),d.bindTexture(a,i.__webglTexture),z(a,n,s),v&&n.mipmaps&&n.mipmaps.length>0)for(let i=0;i<n.mipmaps.length;i++)ve(r.__webglFramebuffer[i],t,n,e.COLOR_ATTACHMENT0,a,i);else ve(r.__webglFramebuffer,t,n,e.COLOR_ATTACHMENT0,a,0);te(n,s)&&N(a),d.unbindTexture()}t.depthBuffer&&Ce(t)}function U(t){let n=j(t)||v,r=t.isWebGLMultipleRenderTargets===!0?t.texture:[t.texture];for(let i=0,a=r.length;i<a;i++){let a=r[i];if(te(a,n)){let n=t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:e.TEXTURE_2D,r=p.get(a).__webglTexture;d.bindTexture(n,r),N(n),d.unbindTexture()}}}function W(t){if(v&&t.samples>0&&Ee(t)===!1){let n=t.isWebGLMultipleRenderTargets?t.texture:[t.texture],r=t.width,i=t.height,a=e.COLOR_BUFFER_BIT,o=[],s=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,c=p.get(t),l=t.isWebGLMultipleRenderTargets===!0;if(l)for(let t=0;t<n.length;t++)d.bindFramebuffer(e.FRAMEBUFFER,c.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),d.bindFramebuffer(e.FRAMEBUFFER,c.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);d.bindFramebuffer(e.READ_FRAMEBUFFER,c.__webglMultisampledFramebuffer),d.bindFramebuffer(e.DRAW_FRAMEBUFFER,c.__webglFramebuffer);for(let u=0;u<n.length;u++){o.push(e.COLOR_ATTACHMENT0+u),t.depthBuffer&&o.push(s);let d=c.__ignoreDepthValues!==void 0&&c.__ignoreDepthValues;if(d===!1&&(t.depthBuffer&&(a|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&(a|=e.STENCIL_BUFFER_BIT)),l&&e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,c.__webglColorRenderbuffer[u]),d===!0&&(e.invalidateFramebuffer(e.READ_FRAMEBUFFER,[s]),e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[s])),l){let t=p.get(n[u]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,r,i,0,0,r,i,a,e.NEAREST),w&&e.invalidateFramebuffer(e.READ_FRAMEBUFFER,o)}if(d.bindFramebuffer(e.READ_FRAMEBUFFER,null),d.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),l)for(let t=0;t<n.length;t++){d.bindFramebuffer(e.FRAMEBUFFER,c.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,c.__webglColorRenderbuffer[t]);let r=p.get(n[t]).__webglTexture;d.bindFramebuffer(e.FRAMEBUFFER,c.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,r,0)}d.bindFramebuffer(e.DRAW_FRAMEBUFFER,c.__webglMultisampledFramebuffer)}}function Te(e){return Math.min(S,e.samples)}function Ee(e){let n=p.get(e);return v&&e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function Oe(e){let t=_.render.frame;T.get(e)!==t&&(T.set(e,t),e.update())}function ke(e,n){let r=e.colorSpace,i=e.format,a=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||e.format===1035||r!==`srgb-linear`&&r!==``&&(G.getTransfer(r)===`srgb`?v===!1?t.has(`EXT_sRGB`)===!0&&i===1023?(e.format=re,e.minFilter=c,e.generateMipmaps=!1):n=Re.sRGBToLinear(n):(i!==1023||a!==1009)&&console.warn(`THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):console.error(`THREE.WebGLTextures: Unsupported texture color space:`,r)),n}this.allocateTextureUnit=ue,this.resetTextureUnits=I,this.setTexture2D=fe,this.setTexture2DArray=pe,this.setTexture3D=me,this.setTextureCube=L,this.rebindTextures=H,this.setupRenderTarget=we,this.updateRenderTargetMipmap=U,this.updateMultisampleRenderTarget=W,this.setupDepthRenderbuffer=Ce,this.setupFrameBufferTexture=ve,this.useMultisampledRTT=Ee}function mo(e,t,n){let r=n.isWebGL2;function i(n,i=``){let a,o=G.getTransfer(i);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return r?e.HALF_FLOAT:(a=t.get(`OES_texture_half_float`),a===null?null:a.HALF_FLOAT_OES);if(n===1021)return e.ALPHA;if(n===1023)return e.RGBA;if(n===1024)return e.LUMINANCE;if(n===1025)return e.LUMINANCE_ALPHA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1035)return a=t.get(`EXT_sRGB`),a===null?null:a.SRGB_ALPHA_EXT;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(o===`srgb`){if(a=t.get(`WEBGL_compressed_texture_s3tc_srgb`),a!==null){if(n===33776)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(a=t.get(`WEBGL_compressed_texture_s3tc`),a!==null){if(n===33776)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(a=t.get(`WEBGL_compressed_texture_pvrtc`),a!==null){if(n===35840)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196)return a=t.get(`WEBGL_compressed_texture_etc1`),a===null?null:a.COMPRESSED_RGB_ETC1_WEBGL;if(n===37492||n===37496){if(a=t.get(`WEBGL_compressed_texture_etc`),a!==null){if(n===37492)return o===`srgb`?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(n===37496)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(a=t.get(`WEBGL_compressed_texture_astc`),a!==null){if(n===37808)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return o===`srgb`?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(a=t.get(`EXT_texture_compression_bptc`),a!==null){if(n===36492)return o===`srgb`?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(a=t.get(`EXT_texture_compression_rgtc`),a!==null){if(n===36492)return a.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?r?e.UNSIGNED_INT_24_8:(a=t.get(`WEBGL_depth_texture`),a===null?null:a.UNSIGNED_INT_24_8_WEBGL):e[n]===void 0?null:e[n]}return{convert:i}}var ho=class extends lr{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},go=class extends Xt{constructor(){super(),this.isGroup=!0,this.type=`Group`}},_o={type:`move`},vo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new go,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new go,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new go,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.rotation,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.rotation,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(_o)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new go;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},yo=class extends ae{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,p=null,m=null,y=null,b=t.getContextAttributes(),x=null,S=null,C=[],w=[],T=new U,E=null,D=new lr;D.layers.enable(1),D.viewport=new We;let O=new lr;O.layers.enable(2),O.viewport=new We;let k=[D,O],A=new ho;A.layers.enable(1),A.layers.enable(2);let j=null,ee=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new vo,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new vo,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new vo,C[e]=t),t.getHandSpace()};function M(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function te(){r.removeEventListener(`select`,M),r.removeEventListener(`selectstart`,M),r.removeEventListener(`selectend`,M),r.removeEventListener(`squeeze`,M),r.removeEventListener(`squeezestart`,M),r.removeEventListener(`squeezeend`,M),r.removeEventListener(`end`,te),r.removeEventListener(`inputsourceschange`,N);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}j=null,ee=null,e.setRenderTarget(x),m=null,p=null,u=null,r=null,S=null,se.stop(),n.isPresenting=!1,e.setPixelRatio(E),e.setSize(T.width,T.height,!1),n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&console.warn(`THREE.WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return p===null?m:p},this.getBinding=function(){return u},this.getFrame=function(){return y},this.getSession=function(){return r},this.setSession=async function(l){if(r=l,r!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,M),r.addEventListener(`selectstart`,M),r.addEventListener(`selectend`,M),r.addEventListener(`squeeze`,M),r.addEventListener(`squeezestart`,M),r.addEventListener(`squeezeend`,M),r.addEventListener(`end`,te),r.addEventListener(`inputsourceschange`,N),b.xrCompatible!==!0&&await t.makeXRCompatible(),E=e.getPixelRatio(),e.getSize(T),r.renderState.layers===void 0||e.capabilities.isWebGL2===!1){let n={antialias:r.renderState.layers!==void 0||b.antialias,alpha:!0,depth:b.depth,stencil:b.stencil,framebufferScaleFactor:i};m=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:m}),e.setPixelRatio(1),e.setSize(m.framebufferWidth,m.framebufferHeight,!1),S=new Ke(m.framebufferWidth,m.framebufferHeight,{format:g,type:d,colorSpace:e.outputColorSpace,stencilBuffer:b.stencil})}else{let n=null,a=null,o=null;b.depth&&(o=b.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=b.stencil?v:_,a=b.stencil?h:f);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=new XRWebGLBinding(r,t),p=u.createProjectionLayer(s),r.updateRenderState({layers:[p]}),e.setPixelRatio(1),e.setSize(p.textureWidth,p.textureHeight,!1),S=new Ke(p.textureWidth,p.textureHeight,{format:g,type:d,depthTexture:new ci(p.textureWidth,p.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:b.stencil,colorSpace:e.outputColorSpace,samples:b.antialias?4:0});let c=e.properties.get(S);c.__ignoreDepthValues=p.ignoreDepthValues}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),se.setContext(r),se.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode};function N(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}let ne=new K,P=new K;function re(e,t,n){ne.setFromMatrixPosition(t.matrixWorld),P.setFromMatrixPosition(n.matrixWorld);let r=ne.distanceTo(P),i=t.projectionMatrix.elements,a=n.projectionMatrix.elements,o=i[14]/(i[10]-1),s=i[14]/(i[10]+1),c=(i[9]+1)/i[5],l=(i[9]-1)/i[5],u=(i[8]-1)/i[0],d=(a[8]+1)/a[0],f=o*u,p=o*d,m=r/(-u+d),h=m*-u;t.matrixWorld.decompose(e.position,e.quaternion,e.scale),e.translateX(h),e.translateZ(m),e.matrixWorld.compose(e.position,e.quaternion,e.scale),e.matrixWorldInverse.copy(e.matrixWorld).invert();let g=o+m,_=s+m,v=f-h,y=p+(r-h),b=c*s/_*g,x=l*s/_*g;e.projectionMatrix.makePerspective(v,y,b,x,g,_),e.projectionMatrixInverse.copy(e.projectionMatrix).invert()}function ie(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;A.near=O.near=D.near=e.near,A.far=O.far=D.far=e.far,(j!==A.near||ee!==A.far)&&(r.updateRenderState({depthNear:A.near,depthFar:A.far}),j=A.near,ee=A.far);let t=e.parent,n=A.cameras;ie(A,t);for(let e=0;e<n.length;e++)ie(n[e],t);n.length===2?re(A,D,O):A.projectionMatrix.copy(D.projectionMatrix),ae(e,A,t)};function ae(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ce*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return A},this.getFoveation=function(){if(p!==null||m!==null)return s},this.setFoveation=function(e){s=e,p!==null&&(p.fixedFoveation=e),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=e)};let F=null;function oe(t,r){if(l=r.getViewerPose(c||a),y=r,l!==null){let t=l.views;m!==null&&(e.setRenderTargetFramebuffer(S,m.framebuffer),e.setRenderTarget(S));let n=!1;t.length!==A.cameras.length&&(A.cameras.length=0,n=!0);for(let r=0;r<t.length;r++){let i=t[r],a=null;if(m!==null)a=m.getViewport(i);else{let t=u.getViewSubImage(p,i);a=t.viewport,r===0&&(e.setRenderTargetTextures(S,t.colorTexture,p.ignoreDepthValues?void 0:t.depthStencilTexture),e.setRenderTarget(S))}let o=k[r];o===void 0&&(o=new lr,o.layers.enable(r),o.viewport=new We,k[r]=o),o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(i.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),r===0&&(A.matrix.copy(o.matrix),A.matrix.decompose(A.position,A.quaternion,A.scale)),n===!0&&A.cameras.push(o)}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,r,c||a)}F&&F(t,r),r.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:r}),y=null}let se=new Sr;se.setAnimationLoop(oe),this.setAnimationLoop=function(e){F=e},this.dispose=function(){}}};function bo(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,rr(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isMeshBasicMaterial||t.isMeshLambertMaterial?a(e,t):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(r,i){r.opacity.value=i.opacity,i.color&&r.diffuse.value.copy(i.color),i.emissive&&r.emissive.value.copy(i.emissive).multiplyScalar(i.emissiveIntensity),i.map&&(r.map.value=i.map,n(i.map,r.mapTransform)),i.alphaMap&&(r.alphaMap.value=i.alphaMap,n(i.alphaMap,r.alphaMapTransform)),i.bumpMap&&(r.bumpMap.value=i.bumpMap,n(i.bumpMap,r.bumpMapTransform),r.bumpScale.value=i.bumpScale,i.side===1&&(r.bumpScale.value*=-1)),i.normalMap&&(r.normalMap.value=i.normalMap,n(i.normalMap,r.normalMapTransform),r.normalScale.value.copy(i.normalScale),i.side===1&&r.normalScale.value.negate()),i.displacementMap&&(r.displacementMap.value=i.displacementMap,n(i.displacementMap,r.displacementMapTransform),r.displacementScale.value=i.displacementScale,r.displacementBias.value=i.displacementBias),i.emissiveMap&&(r.emissiveMap.value=i.emissiveMap,n(i.emissiveMap,r.emissiveMapTransform)),i.specularMap&&(r.specularMap.value=i.specularMap,n(i.specularMap,r.specularMapTransform)),i.alphaTest>0&&(r.alphaTest.value=i.alphaTest);let a=t.get(i).envMap;if(a&&(r.envMap.value=a,r.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,r.reflectivity.value=i.reflectivity,r.ior.value=i.ior,r.refractionRatio.value=i.refractionRatio),i.lightMap){r.lightMap.value=i.lightMap;let t=e._useLegacyLights===!0?Math.PI:1;r.lightMapIntensity.value=i.lightMapIntensity*t,n(i.lightMap,r.lightMapTransform)}i.aoMap&&(r.aoMap.value=i.aoMap,r.aoMapIntensity.value=i.aoMapIntensity,n(i.aoMap,r.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,r){e.metalness.value=r.metalness,r.metalnessMap&&(e.metalnessMap.value=r.metalnessMap,n(r.metalnessMap,e.metalnessMapTransform)),e.roughness.value=r.roughness,r.roughnessMap&&(e.roughnessMap.value=r.roughnessMap,n(r.roughnessMap,e.roughnessMapTransform)),t.get(r).envMap&&(e.envMapIntensity.value=r.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessRange[0],e.iridescenceThicknessMaximum.value=t.iridescenceThicknessRange[1],t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function xo(e,t,n,r){let i={},a={},o=[],s=n.isWebGL2?e.getParameter(e.MAX_UNIFORM_BUFFER_BINDINGS):0;function c(e,t){let n=t.program;r.uniformBlockBinding(e,n)}function l(e,n){let o=i[e.id];o===void 0&&(m(e),o=u(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let c=t.render.frame;a[e.id]!==c&&(f(e),a[e.id]=c)}function u(t){let n=d();t.__bindingPointIndex=n;let r=e.createBuffer(),i=t.__size,a=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,r),e.bufferData(e.UNIFORM_BUFFER,i,a),e.bindBuffer(e.UNIFORM_BUFFER,null),e.bindBufferBase(e.UNIFORM_BUFFER,n,r),r}function d(){for(let e=0;e<s;e++)if(o.indexOf(e)===-1)return o.push(e),e;return console.error(`THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached.`),0}function f(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let t=0,n=r.length;t<n;t++){let n=r[t];if(p(n,t,a)===!0){let t=n.__offset,r=Array.isArray(n.value)?n.value:[n.value],i=0;for(let a=0;a<r.length;a++){let o=r[a],s=h(o);typeof o==`number`?(n.__data[0]=o,e.bufferSubData(e.UNIFORM_BUFFER,t+i,n.__data)):o.isMatrix3?(n.__data[0]=o.elements[0],n.__data[1]=o.elements[1],n.__data[2]=o.elements[2],n.__data[3]=o.elements[0],n.__data[4]=o.elements[3],n.__data[5]=o.elements[4],n.__data[6]=o.elements[5],n.__data[7]=o.elements[0],n.__data[8]=o.elements[6],n.__data[9]=o.elements[7],n.__data[10]=o.elements[8],n.__data[11]=o.elements[0]):(o.toArray(n.__data,i),i+=s.storage/Float32Array.BYTES_PER_ELEMENT)}e.bufferSubData(e.UNIFORM_BUFFER,t,n.__data)}}e.bindBuffer(e.UNIFORM_BUFFER,null)}function p(e,t,n){let r=e.value;if(n[t]===void 0){if(typeof r==`number`)n[t]=r;else{let e=Array.isArray(r)?r:[r],i=[];for(let t=0;t<e.length;t++)i.push(e[t].clone());n[t]=i}return!0}if(typeof r==`number`){if(n[t]!==r)return n[t]=r,!0}else{let e=Array.isArray(n[t])?n[t]:[n[t]],i=Array.isArray(r)?r:[r];for(let t=0;t<e.length;t++){let n=e[t];if(n.equals(i[t])===!1)return n.copy(i[t]),!0}}return!1}function m(e){let t=e.uniforms,n=0,r=0;for(let e=0,i=t.length;e<i;e++){let i=t[e],a={boundary:0,storage:0},o=Array.isArray(i.value)?i.value:[i.value];for(let e=0,t=o.length;e<t;e++){let t=o[e],n=h(t);a.boundary+=n.boundary,a.storage+=n.storage}if(i.__data=new Float32Array(a.storage/Float32Array.BYTES_PER_ELEMENT),i.__offset=n,e>0){r=n%16;let e=16-r;r!==0&&e-a.boundary<0&&(n+=16-r,i.__offset=n)}n+=a.storage}return r=n%16,r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e){let t={boundary:0,storage:0};return typeof e==`number`?(t.boundary=4,t.storage=4):e.isVector2?(t.boundary=8,t.storage=8):e.isVector3||e.isColor?(t.boundary=16,t.storage=12):e.isVector4?(t.boundary=16,t.storage=16):e.isMatrix3?(t.boundary=48,t.storage=48):e.isMatrix4?(t.boundary=64,t.storage=64):e.isTexture?console.warn(`THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group.`):console.warn(`THREE.WebGLRenderer: Unsupported uniform value type.`,e),t}function g(t){let n=t.target;n.removeEventListener(`dispose`,g);let r=o.indexOf(n.__bindingPointIndex);o.splice(r,1),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);o=[],i={},a={}}return{bind:c,update:l,dispose:_}}var So=class{constructor(e={}){let{canvas:t=Oe(),context:n=null,depth:r=!0,stencil:i=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:f=!1}=e;this.isWebGLRenderer=!0;let p;p=n===null?a:n.getContextAttributes().alpha;let h=new Uint32Array(4),g=new Int32Array(4),_=null,v=null,y=[],b=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=k,this._useLegacyLights=!1,this.toneMapping=0,this.toneMappingExposure=1;let x=this,S=!1,C=0,w=0,T=null,E=-1,D=null,O=new We,j=new We,ee=null,M=new mn(0),te=0,N=t.width,ne=t.height,P=1,re=null,ie=null,ae=new We(0,0,N,ne),F=new We(0,0,N,ne),oe=!1,se=new xr,ce=!1,le=!1,I=null,ue=new Tt,de=new U,fe=new K,pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function me(){return T===null?P:1}let L=n;function he(e,n){for(let r=0;r<e.length;r++){let i=e[r],a=t.getContext(i,n);if(a!==null)return a}return null}try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r159`),t.addEventListener(`webglcontextlost`,Le,!1),t.addEventListener(`webglcontextrestored`,Re,!1),t.addEventListener(`webglcontextcreationerror`,ze,!1),L===null){let t=[`webgl2`,`webgl`,`experimental-webgl`];if(x.isWebGL1Renderer===!0&&t.shift(),L=he(t,e),L===null)throw he(t)?Error(`Error creating WebGL context with your selected attributes.`):Error(`Error creating WebGL context.`)}typeof WebGLRenderingContext<`u`&&L instanceof WebGLRenderingContext&&console.warn(`THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163.`),L.getShaderPrecisionFormat===void 0&&(L.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(e){throw console.error(`THREE.WebGLRenderer: `+e.message),e}let ge,R,z,B,V,_e,ve,ye,be,Se,Ce,H,we,W,Te,Ee,De,ke,Ae,je,Me,Ne,Pe,G;function Fe(){ge=new ei(L),R=new Ar(L,ge,e),ge.init(R),Ne=new mo(L,ge,R),z=new fo(L,ge,R),B=new ri(L),V=new Ja,_e=new po(L,ge,z,V,R,Ne,B),ve=new Mr(x),ye=new $r(x),be=new Cr(L,R),Pe=new Or(L,ge,be,R),Se=new ti(L,be,B,Pe),Ce=new si(L,Se,be,B),Ae=new oi(L,R,_e),Ee=new jr(V),H=new qa(x,ve,ye,ge,R,Pe,Ee),we=new bo(x,V),W=new Qa,Te=new ao(ge,R),ke=new Dr(x,ve,ye,z,Ce,p,s),De=new uo(x,Ce,R),G=new xo(L,B,R,z),je=new kr(L,ge,B,R),Me=new ni(L,ge,B,R),B.programs=H.programs,x.capabilities=R,x.extensions=ge,x.properties=V,x.renderLists=W,x.shadowMap=De,x.state=z,x.info=B}Fe();let Ie=new yo(x,L);this.xr=Ie,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let e=ge.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ge.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return P},this.setPixelRatio=function(e){e!==void 0&&(P=e,this.setSize(N,ne,!1))},this.getSize=function(e){return e.set(N,ne)},this.setSize=function(e,n,r=!0){if(Ie.isPresenting){console.warn(`THREE.WebGLRenderer: Can't change size while VR device is presenting.`);return}N=e,ne=n,t.width=Math.floor(e*P),t.height=Math.floor(n*P),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),this.setViewport(0,0,e,n)},this.getDrawingBufferSize=function(e){return e.set(N*P,ne*P).floor()},this.setDrawingBufferSize=function(e,n,r){N=e,ne=n,P=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.getCurrentViewport=function(e){return e.copy(O)},this.getViewport=function(e){return e.copy(ae)},this.setViewport=function(e,t,n,r){e.isVector4?ae.set(e.x,e.y,e.z,e.w):ae.set(e,t,n,r),z.viewport(O.copy(ae).multiplyScalar(P).floor())},this.getScissor=function(e){return e.copy(F)},this.setScissor=function(e,t,n,r){e.isVector4?F.set(e.x,e.y,e.z,e.w):F.set(e,t,n,r),z.scissor(j.copy(F).multiplyScalar(P).floor())},this.getScissorTest=function(){return oe},this.setScissorTest=function(e){z.setScissorTest(oe=e)},this.setOpaqueSort=function(e){re=e},this.setTransparentSort=function(e){ie=e},this.getClearColor=function(e){return e.copy(ke.getClearColor())},this.setClearColor=function(){ke.setClearColor.apply(ke,arguments)},this.getClearAlpha=function(){return ke.getClearAlpha()},this.setClearAlpha=function(){ke.setClearAlpha.apply(ke,arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(T!==null){let t=T.texture.format;e=t===1033||t===1031||t===1029}if(e){let e=T.texture.type,t=e===1009||e===1014||e===1012||e===1020||e===1017||e===1018,n=ke.getClearColor(),r=ke.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(h[0]=i,h[1]=a,h[2]=o,h[3]=r,L.clearBufferuiv(L.COLOR,0,h)):(g[0]=i,g[1]=a,g[2]=o,g[3]=r,L.clearBufferiv(L.COLOR,0,g))}else r|=L.COLOR_BUFFER_BIT}t&&(r|=L.DEPTH_BUFFER_BIT),n&&(r|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),L.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener(`webglcontextlost`,Le,!1),t.removeEventListener(`webglcontextrestored`,Re,!1),t.removeEventListener(`webglcontextcreationerror`,ze,!1),W.dispose(),Te.dispose(),V.dispose(),ve.dispose(),ye.dispose(),Ce.dispose(),Pe.dispose(),G.dispose(),H.dispose(),Ie.dispose(),Ie.removeEventListener(`sessionstart`,Je),Ie.removeEventListener(`sessionend`,Ye),I&&=(I.dispose(),null),Xe.stop()};function Le(e){e.preventDefault(),console.log(`THREE.WebGLRenderer: Context Lost.`),S=!0}function Re(){console.log(`THREE.WebGLRenderer: Context Restored.`),S=!1;let e=B.autoReset,t=De.enabled,n=De.autoUpdate,r=De.needsUpdate,i=De.type;Fe(),B.autoReset=e,De.enabled=t,De.autoUpdate=n,De.needsUpdate=r,De.type=i}function ze(e){console.error(`THREE.WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Be(e){let t=e.target;t.removeEventListener(`dispose`,Be),Ve(t)}function Ve(e){He(e),V.remove(e)}function He(e){let t=V.get(e).programs;t!==void 0&&(t.forEach(function(e){H.releaseProgram(e)}),e.isShaderMaterial&&H.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=pe);let o=i.isMesh&&i.matrixWorld.determinant()<0,s=at(e,t,n,r,i);z.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Se.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;Pe.setup(i,r,s,n,c);let h,g=je;if(c!==null&&(h=be.get(c),g=Me,g.setIndex(h)),i.isMesh)r.wireframe===!0?(z.setLineWidth(r.wireframeLinewidth*me()),g.setMode(L.LINES)):g.setMode(L.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),z.setLineWidth(e*me()),i.isLineSegments?g.setMode(L.LINES):i.isLineLoop?g.setMode(L.LINE_LOOP):g.setMode(L.LINE_STRIP)}else i.isPoints?g.setMode(L.POINTS):i.isSprite&&g.setMode(L.TRIANGLES);if(i.isBatchedMesh)g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function Ue(e,t,n){e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,nt(e,t,n),e.side=0,e.needsUpdate=!0,nt(e,t,n),e.side=2):nt(e,t,n)}this.compile=function(e,t,n=null){n===null&&(n=e),v=Te.get(n),v.init(),b.push(v),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(v.pushLight(e),e.castShadow&&v.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(v.pushLight(e),e.castShadow&&v.pushShadow(e))}),v.setupLights(x._useLegacyLights);let r=new Set;return e.traverse(function(e){let t=e.material;if(t){if(Array.isArray(t))for(let i=0;i<t.length;i++){let a=t[i];Ue(a,n,e),r.add(a)}else Ue(t,n,e),r.add(t)}}),b.pop(),v=null,r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){if(r.forEach(function(e){V.get(e).currentProgram.isReady()&&r.delete(e)}),r.size===0){t(e);return}setTimeout(n,10)}ge.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Ge=null;function qe(e){Ge&&Ge(e)}function Je(){Xe.stop()}function Ye(){Xe.start()}let Xe=new Sr;Xe.setAnimationLoop(qe),typeof self<`u`&&Xe.setContext(self),this.setAnimationLoop=function(e){Ge=e,Ie.setAnimationLoop(e),e===null?Xe.stop():Xe.start()},Ie.addEventListener(`sessionstart`,Je),Ie.addEventListener(`sessionend`,Ye),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){console.error(`THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(S===!0)return;e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),Ie.enabled===!0&&Ie.isPresenting===!0&&(Ie.cameraAutoUpdate===!0&&Ie.updateCamera(t),t=Ie.getCamera()),e.isScene===!0&&e.onBeforeRender(x,e,t,T),v=Te.get(e,b.length),v.init(),b.push(v),ue.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),se.setFromProjectionMatrix(ue),le=this.localClippingEnabled,ce=Ee.init(this.clippingPlanes,le),_=W.get(e,y.length),_.init(),y.push(_),Ze(e,t,0,x.sortObjects),_.finish(),x.sortObjects===!0&&_.sort(re,ie),this.info.render.frame++,ce===!0&&Ee.beginShadows();let n=v.state.shadowsArray;if(De.render(n,e,t),ce===!0&&Ee.endShadows(),this.info.autoReset===!0&&this.info.reset(),ke.render(_,e),v.setupLights(x._useLegacyLights),t.isArrayCamera){let n=t.cameras;for(let t=0,r=n.length;t<r;t++){let r=n[t];Qe(_,e,r,r.viewport)}}else Qe(_,e,t);T!==null&&(_e.updateMultisampleRenderTarget(T),_e.updateRenderTargetMipmap(T)),e.isScene===!0&&e.onAfterRender(x,e,t),Pe.resetDefaultState(),E=-1,D=null,b.pop(),v=b.length>0?b[b.length-1]:null,y.pop(),_=y.length>0?y[y.length-1]:null};function Ze(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)v.pushLight(e),e.castShadow&&v.pushShadow(e);else if(e.isSprite){if(!e.frustumCulled||se.intersectsSprite(e)){r&&fe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ue);let t=Ce.update(e),i=e.material;i.visible&&_.push(e,t,i,n,fe.z,null)}}else if((e.isMesh||e.isLine||e.isPoints)&&(!e.frustumCulled||se.intersectsObject(e))){let t=Ce.update(e),i=e.material;if(r&&(e.boundingSphere===void 0?(t.boundingSphere===null&&t.computeBoundingSphere(),fe.copy(t.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),fe.copy(e.boundingSphere.center)),fe.applyMatrix4(e.matrixWorld).applyMatrix4(ue)),Array.isArray(i)){let r=t.groups;for(let a=0,o=r.length;a<o;a++){let o=r[a],s=i[o.materialIndex];s&&s.visible&&_.push(e,t,s,n,fe.z,o)}}else i.visible&&_.push(e,t,i,n,fe.z,null)}}let i=e.children;for(let e=0,a=i.length;e<a;e++)Ze(i[e],t,n,r)}function Qe(e,t,n,r){let i=e.opaque,a=e.transmissive,o=e.transparent;v.setupLightsView(n),ce===!0&&Ee.setGlobalState(x.clippingPlanes,n),a.length>0&&$e(i,a,t,n),r&&z.viewport(O.copy(r)),i.length>0&&et(i,t,n),a.length>0&&et(a,t,n),o.length>0&&et(o,t,n),z.buffers.depth.setTest(!0),z.buffers.depth.setMask(!0),z.buffers.color.setMask(!0),z.setPolygonOffset(!1)}function $e(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;let i=R.isWebGL2;I===null&&(I=new Ke(1,1,{generateMipmaps:!0,type:ge.has(`EXT_color_buffer_half_float`)?m:d,minFilter:u,samples:i?4:0})),x.getDrawingBufferSize(de),i?I.setSize(de.x,de.y):I.setSize(xe(de.x),xe(de.y));let a=x.getRenderTarget();x.setRenderTarget(I),x.getClearColor(M),te=x.getClearAlpha(),te<1&&x.setClearColor(16777215,.5),x.clear();let o=x.toneMapping;x.toneMapping=0,et(e,n,r),_e.updateMultisampleRenderTarget(I),_e.updateRenderTargetMipmap(I);let s=!1;for(let e=0,i=t.length;e<i;e++){let i=t[e],a=i.object,o=i.geometry,c=i.material,l=i.group;if(c.side===2&&a.layers.test(r.layers)){let e=c.side;c.side=1,c.needsUpdate=!0,tt(a,n,r,o,c,l),c.side=e,c.needsUpdate=!0,s=!0}}s===!0&&(_e.updateMultisampleRenderTarget(I),_e.updateRenderTargetMipmap(I)),x.setRenderTarget(a),x.setClearColor(M,te),x.toneMapping=o}function et(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],o=a.object,s=a.geometry,c=r===null?a.material:r,l=a.group;o.layers.test(n.layers)&&tt(o,t,n,s,c,l)}}function tt(e,t,n,r,i,a){e.onBeforeRender(x,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(x,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,x.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,x.renderBufferDirect(n,t,r,i,e,a),i.side=2):x.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(x,t,n,r,i,a)}function nt(e,t,n){t.isScene!==!0&&(t=pe);let r=V.get(e),i=v.state.lights,a=v.state.shadowsArray,o=i.state.version,s=H.getParameters(e,i.state,a,t,n),c=H.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial?t.environment:null,r.fog=t.fog,r.envMap=(e.isMeshStandardMaterial?ye:ve).get(e.envMap||r.environment),l===void 0&&(e.addEventListener(`dispose`,Be),l=new Map,r.programs=l);let u=l.get(c);if(u!==void 0){if(r.currentProgram===u&&r.lightsStateVersion===o)return it(e,s),u}else s.uniforms=H.getUniforms(e),e.onBuild(n,s,x),e.onBeforeCompile(s,x),u=H.acquireProgram(s,c),l.set(c,u),r.uniforms=s.uniforms;let d=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(d.clippingPlanes=Ee.uniform),it(e,s),r.needsLights=st(e),r.lightsStateVersion=o,r.needsLights&&(d.ambientLightColor.value=i.state.ambient,d.lightProbe.value=i.state.probe,d.directionalLights.value=i.state.directional,d.directionalLightShadows.value=i.state.directionalShadow,d.spotLights.value=i.state.spot,d.spotLightShadows.value=i.state.spotShadow,d.rectAreaLights.value=i.state.rectArea,d.ltc_1.value=i.state.rectAreaLTC1,d.ltc_2.value=i.state.rectAreaLTC2,d.pointLights.value=i.state.point,d.pointLightShadows.value=i.state.pointShadow,d.hemisphereLights.value=i.state.hemi,d.directionalShadowMap.value=i.state.directionalShadowMap,d.directionalShadowMatrix.value=i.state.directionalShadowMatrix,d.spotShadowMap.value=i.state.spotShadowMap,d.spotLightMatrix.value=i.state.spotLightMatrix,d.spotLightMap.value=i.state.spotLightMap,d.pointShadowMap.value=i.state.pointShadowMap,d.pointShadowMatrix.value=i.state.pointShadowMatrix),r.currentProgram=u,r.uniformsList=null,u}function rt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=ha.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function it(e,t){let n=V.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function at(e,t,n,r,i){t.isScene!==!0&&(t=pe),_e.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial?t.environment:null,s=T===null?x.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:A,c=(r.isMeshStandardMaterial?ye:ve).get(r.envMap||o),l=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,u=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),d=!!n.morphAttributes.position,f=!!n.morphAttributes.normal,p=!!n.morphAttributes.color,m=0;r.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(m=x.toneMapping);let h=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,g=h===void 0?0:h.length,_=V.get(r),y=v.state.lights;if(ce===!0&&(le===!0||e!==D)){let t=e===D&&r.id===E;Ee.setState(r,e,t)}let b=!1;r.version===_.__version?_.needsLights&&_.lightsStateVersion!==y.state.version?b=!0:_.outputColorSpace===s?i.isBatchedMesh&&_.batching===!1||!i.isBatchedMesh&&_.batching===!0||i.isInstancedMesh&&_.instancing===!1||!i.isInstancedMesh&&_.instancing===!0||i.isSkinnedMesh&&_.skinning===!1||!i.isSkinnedMesh&&_.skinning===!0||i.isInstancedMesh&&_.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&_.instancingColor===!1&&i.instanceColor!==null?b=!0:_.envMap===c?r.fog===!0&&_.fog!==a||_.numClippingPlanes!==void 0&&(_.numClippingPlanes!==Ee.numPlanes||_.numIntersection!==Ee.numIntersection)?b=!0:_.vertexAlphas===l&&_.vertexTangents===u&&_.morphTargets===d&&_.morphNormals===f&&_.morphColors===p&&_.toneMapping===m?R.isWebGL2===!0&&_.morphTargetsCount!==g&&(b=!0):b=!0:b=!0:b=!0:(b=!0,_.__version=r.version);let S=_.currentProgram;b===!0&&(S=nt(r,t,i));let C=!1,w=!1,O=!1,k=S.getUniforms(),j=_.uniforms;if(z.useProgram(S.program)&&(C=!0,w=!0,O=!0),r.id!==E&&(E=r.id,w=!0),C||D!==e){k.setValue(L,`projectionMatrix`,e.projectionMatrix),k.setValue(L,`viewMatrix`,e.matrixWorldInverse);let t=k.map.cameraPosition;t!==void 0&&t.setValue(L,fe.setFromMatrixPosition(e.matrixWorld)),R.logarithmicDepthBuffer&&k.setValue(L,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&k.setValue(L,`isOrthographic`,e.isOrthographicCamera===!0),D!==e&&(D=e,w=!0,O=!0)}if(i.isSkinnedMesh){k.setOptional(L,i,`bindMatrix`),k.setOptional(L,i,`bindMatrixInverse`);let e=i.skeleton;e&&(R.floatVertexTextures?(e.boneTexture===null&&e.computeBoneTexture(),k.setValue(L,`boneTexture`,e.boneTexture,_e)):console.warn(`THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required.`))}i.isBatchedMesh&&(k.setOptional(L,i,`batchingTexture`),k.setValue(L,`batchingTexture`,i._matricesTexture,_e));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0&&R.isWebGL2===!0)&&Ae.update(i,n,S),(w||_.receiveShadow!==i.receiveShadow)&&(_.receiveShadow=i.receiveShadow,k.setValue(L,`receiveShadow`,i.receiveShadow)),r.isMeshGouraudMaterial&&r.envMap!==null&&(j.envMap.value=c,j.flipEnvMap.value=c.isCubeTexture&&c.isRenderTargetTexture===!1?-1:1),w&&(k.setValue(L,`toneMappingExposure`,x.toneMappingExposure),_.needsLights&&ot(j,O),a&&r.fog===!0&&we.refreshFogUniforms(j,a),we.refreshMaterialUniforms(j,r,P,ne,I),ha.upload(L,rt(_),j,_e)),r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(ha.upload(L,rt(_),j,_e),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&k.setValue(L,`center`,i.center),k.setValue(L,`modelViewMatrix`,i.modelViewMatrix),k.setValue(L,`normalMatrix`,i.normalMatrix),k.setValue(L,`modelMatrix`,i.matrixWorld),r.isShaderMaterial||r.isRawShaderMaterial){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++)if(R.isWebGL2){let n=e[t];G.update(n,S),G.bind(n,S)}else console.warn(`THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.`)}return S}function ot(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function st(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return w},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(e,t,n){V.get(e.texture).__webglTexture=t,V.get(e.depthTexture).__webglTexture=n;let r=V.get(e);r.__hasExternalTextures=!0,r.__hasExternalTextures&&(r.__autoAllocateDepthBuffer=n===void 0,r.__autoAllocateDepthBuffer||ge.has(`WEBGL_multisampled_render_to_texture`)===!0&&(console.warn(`THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided`),r.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(e,t){let n=V.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){T=e,C=t,w=n;let r=!0,i=null,a=!1,o=!1;if(e){let s=V.get(e);s.__useDefaultFramebuffer===void 0?s.__webglFramebuffer===void 0?_e.setupRenderTarget(e):s.__hasExternalTextures&&_e.rebindTextures(e,V.get(e.texture).__webglTexture,V.get(e.depthTexture).__webglTexture):(z.bindFramebuffer(L.FRAMEBUFFER,null),r=!1);let c=e.texture;(c.isData3DTexture||c.isDataArrayTexture||c.isCompressedArrayTexture)&&(o=!0);let l=V.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(i=Array.isArray(l[t])?l[t][n]:l[t],a=!0):i=R.isWebGL2&&e.samples>0&&_e.useMultisampledRTT(e)===!1?V.get(e).__webglMultisampledFramebuffer:Array.isArray(l)?l[n]:l,O.copy(e.viewport),j.copy(e.scissor),ee=e.scissorTest}else O.copy(ae).multiplyScalar(P).floor(),j.copy(F).multiplyScalar(P).floor(),ee=oe;if(z.bindFramebuffer(L.FRAMEBUFFER,i)&&R.drawBuffers&&r&&z.drawBuffers(e,i),z.viewport(O),z.scissor(j),z.setScissorTest(ee),a){let r=V.get(e.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(o){let r=V.get(e.texture),i=t||0;L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,r.__webglTexture,n||0,i)}E=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o){if(!(e&&e.isWebGLRenderTarget)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let s=V.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(s=s[o]),s){z.bindFramebuffer(L.FRAMEBUFFER,s);try{let o=e.texture,s=o.format,c=o.type;if(s!==1023&&Ne.convert(s)!==L.getParameter(L.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}let l=c===1016&&(ge.has(`EXT_color_buffer_half_float`)||R.isWebGL2&&ge.has(`EXT_color_buffer_float`));if(c!==1009&&Ne.convert(c)!==L.getParameter(L.IMPLEMENTATION_COLOR_READ_TYPE)&&!(c===1015&&(R.isWebGL2||ge.has(`OES_texture_float`)||ge.has(`WEBGL_color_buffer_float`)))&&!l){console.error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&L.readPixels(t,n,r,i,Ne.convert(s),Ne.convert(c),a)}finally{let e=T===null?null:V.get(T).__webglFramebuffer;z.bindFramebuffer(L.FRAMEBUFFER,e)}}},this.copyFramebufferToTexture=function(e,t,n=0){let r=2**-n,i=Math.floor(t.image.width*r),a=Math.floor(t.image.height*r);_e.setTexture2D(t,0),L.copyTexSubImage2D(L.TEXTURE_2D,n,0,0,e.x,e.y,i,a),z.unbindTexture()},this.copyTextureToTexture=function(e,t,n,r=0){let i=t.image.width,a=t.image.height,o=Ne.convert(n.format),s=Ne.convert(n.type);_e.setTexture2D(n,0),L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,n.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,n.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,n.unpackAlignment),t.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,r,e.x,e.y,i,a,o,s,t.image.data):t.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,r,e.x,e.y,t.mipmaps[0].width,t.mipmaps[0].height,o,t.mipmaps[0].data):L.texSubImage2D(L.TEXTURE_2D,r,e.x,e.y,o,s,t.image),r===0&&n.generateMipmaps&&L.generateMipmap(L.TEXTURE_2D),z.unbindTexture()},this.copyTextureToTexture3D=function(e,t,n,r,i=0){if(x.isWebGL1Renderer){console.warn(`THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.`);return}let a=e.max.x-e.min.x+1,o=e.max.y-e.min.y+1,s=e.max.z-e.min.z+1,c=Ne.convert(r.format),l=Ne.convert(r.type),u;if(r.isData3DTexture)_e.setTexture3D(r,0),u=L.TEXTURE_3D;else if(r.isDataArrayTexture)_e.setTexture2DArray(r,0),u=L.TEXTURE_2D_ARRAY;else{console.warn(`THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.`);return}L.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,r.flipY),L.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,r.premultiplyAlpha),L.pixelStorei(L.UNPACK_ALIGNMENT,r.unpackAlignment);let d=L.getParameter(L.UNPACK_ROW_LENGTH),f=L.getParameter(L.UNPACK_IMAGE_HEIGHT),p=L.getParameter(L.UNPACK_SKIP_PIXELS),m=L.getParameter(L.UNPACK_SKIP_ROWS),h=L.getParameter(L.UNPACK_SKIP_IMAGES),g=n.isCompressedTexture?n.mipmaps[0]:n.image;L.pixelStorei(L.UNPACK_ROW_LENGTH,g.width),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,g.height),L.pixelStorei(L.UNPACK_SKIP_PIXELS,e.min.x),L.pixelStorei(L.UNPACK_SKIP_ROWS,e.min.y),L.pixelStorei(L.UNPACK_SKIP_IMAGES,e.min.z),n.isDataTexture||n.isData3DTexture?L.texSubImage3D(u,i,t.x,t.y,t.z,a,o,s,c,l,g.data):n.isCompressedArrayTexture?(console.warn(`THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture.`),L.compressedTexSubImage3D(u,i,t.x,t.y,t.z,a,o,s,c,g.data)):L.texSubImage3D(u,i,t.x,t.y,t.z,a,o,s,c,l,g),L.pixelStorei(L.UNPACK_ROW_LENGTH,d),L.pixelStorei(L.UNPACK_IMAGE_HEIGHT,f),L.pixelStorei(L.UNPACK_SKIP_PIXELS,p),L.pixelStorei(L.UNPACK_SKIP_ROWS,m),L.pixelStorei(L.UNPACK_SKIP_IMAGES,h),i===0&&r.generateMipmaps&&L.generateMipmap(u),z.unbindTexture()},this.initTexture=function(e){e.isCubeTexture?_e.setTextureCube(e,0):e.isData3DTexture?_e.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?_e.setTexture2DArray(e,0):_e.setTexture2D(e,0),z.unbindTexture()},this.resetState=function(){C=0,w=0,T=null,z.reset(),Pe.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ie}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===`display-p3`?`display-p3`:`srgb`,t.unpackColorSpace=G.workingColorSpace===`display-p3-linear`?`display-p3`:`srgb`}get physicallyCorrectLights(){return console.warn(`THREE.WebGLRenderer: The property .physicallyCorrectLights has been removed. Set renderer.useLegacyLights instead.`),!this.useLegacyLights}set physicallyCorrectLights(e){console.warn(`THREE.WebGLRenderer: The property .physicallyCorrectLights has been removed. Set renderer.useLegacyLights instead.`),this.useLegacyLights=!e}get outputEncoding(){return console.warn(`THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead.`),this.outputColorSpace===`srgb`?E:T}set outputEncoding(e){console.warn(`THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead.`),this.outputColorSpace=e===3001?k:A}get useLegacyLights(){return console.warn(`THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733.`),this._useLegacyLights}set useLegacyLights(e){console.warn(`THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733.`),this._useLegacyLights=e}},Co=class extends So{};Co.prototype.isWebGL1Renderer=!0;var wo=class extends Xt{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}},To=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=P,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=le()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn(`THREE.InterleavedBuffer: "updateRange" is deprecated and removed in r169. Use "addUpdateRange()" instead.`),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=le()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=le()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Eo=new K,Do=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Eo.fromBufferAttribute(this,t),Eo.applyMatrix4(e),this.setXYZ(t,Eo.x,Eo.y,Eo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Eo.fromBufferAttribute(this,t),Eo.applyNormalMatrix(e),this.setXYZ(t,Eo.x,Eo.y,Eo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Eo.fromBufferAttribute(this,t),Eo.transformDirection(e),this.setXYZ(t,Eo.x,Eo.y,Eo.z);return this}setX(e,t){return this.normalized&&(t=H(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=H(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=H(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=H(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Ce(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Ce(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Ce(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Ce(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=H(t,this.array),n=H(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=H(t,this.array),n=H(n,this.array),r=H(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=H(t,this.array),n=H(n,this.array),r=H(r,this.array),i=H(i,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){console.log(`THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new xn(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log(`THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Oo=class extends _n{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new mn(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},ko,Ao=new K,jo=new K,Mo=new K,No=new U,Po=new U,Fo=new Tt,Io=new K,Lo=new K,Ro=new K,zo=new U,Bo=new U,Vo=new U,Ho=class extends Xt{constructor(e=new Oo){if(super(),this.isSprite=!0,this.type=`Sprite`,ko===void 0){ko=new Mn;let e=new To(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);ko.setIndex([0,1,2,0,2,3]),ko.setAttribute(`position`,new Do(e,3,0,!1)),ko.setAttribute(`uv`,new Do(e,2,3,!1))}this.geometry=ko,this.material=e,this.center=new U(.5,.5)}raycast(e,t){e.camera===null&&console.error(`THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),jo.setFromMatrixScale(this.matrixWorld),Fo.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),Mo.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&jo.multiplyScalar(-Mo.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;Uo(Io.set(-.5,-.5,0),Mo,a,jo,r,i),Uo(Lo.set(.5,-.5,0),Mo,a,jo,r,i),Uo(Ro.set(.5,.5,0),Mo,a,jo,r,i),zo.set(0,0),Bo.set(1,0),Vo.set(1,1);let o=e.ray.intersectTriangle(Io,Lo,Ro,!1,Ao);if(o===null&&(Uo(Lo.set(-.5,.5,0),Mo,a,jo,r,i),Bo.set(0,1),o=e.ray.intersectTriangle(Io,Ro,Lo,!1,Ao),o===null))return;let s=e.ray.origin.distanceTo(Ao);s<e.near||s>e.far||t.push({distance:s,point:Ao.clone(),uv:ln.getInterpolation(Ao,Io,Lo,Ro,zo,Bo,Vo,new U),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function Uo(e,t,n,r,i,a){No.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?Po.copy(No):(Po.x=a*No.x-i*No.y,Po.y=i*No.x+a*No.y),e.copy(t),e.x+=Po.x,e.y+=Po.y,e.applyMatrix4(Fo)}var Wo=class extends Ue{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Go=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200}getPoint(){return console.warn(`THREE.Curve: .getPoint() not implemented.`),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new U:new K);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new K,r=[],i=[],a=[],o=new K,s=new Tt;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new K)}i[0]=new K,a[0]=new K;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(I(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(I(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ko=class extends Go{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t){let n=t||new U,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},qo=class extends Ko{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Jo(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Yo=new K,Xo=new Jo,Zo=new Jo,Qo=new Jo,$o=class extends Go{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new K){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(Yo.subVectors(r[0],r[1]).add(r[0]),c=Yo);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Yo.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Yo),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Xo.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),Zo.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Qo.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Xo.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),Zo.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Qo.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Xo.calc(s),Zo.calc(s),Qo.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function es(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function ts(e,t){let n=1-e;return n*n*t}function ns(e,t){return 2*(1-e)*e*t}function rs(e,t){return e*e*t}function is(e,t,n,r){return ts(e,t)+ns(e,n)+rs(e,r)}function as(e,t){let n=1-e;return n*n*n*t}function os(e,t){let n=1-e;return 3*n*n*e*t}function ss(e,t){return 3*(1-e)*e*e*t}function cs(e,t){return e*e*e*t}function ls(e,t,n,r,i){return as(e,t)+os(e,n)+ss(e,r)+cs(e,i)}var us=class extends Go{constructor(e=new U,t=new U,n=new U,r=new U){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ls(e,r.x,i.x,a.x,o.x),ls(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ds=class extends Go{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(ls(e,r.x,i.x,a.x,o.x),ls(e,r.y,i.y,a.y,o.y),ls(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},fs=class extends Go{constructor(e=new U,t=new U){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new U){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ps=class extends Go{constructor(e=new K,t=new K){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new K){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ms=class extends Go{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(is(e,r.x,i.x,a.x),is(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},hs=class extends Go{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(is(e,r.x,i.x,a.x),is(e,r.y,i.y,a.y),is(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},gs=class extends Go{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new U){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(es(o,s.x,c.x,l.x,u.x),es(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new U().fromArray(n))}return this}},_s=Object.freeze({__proto__:null,ArcCurve:qo,CatmullRomCurve3:$o,CubicBezierCurve:us,CubicBezierCurve3:ds,EllipseCurve:Ko,LineCurve:fs,LineCurve3:ps,QuadraticBezierCurve:ms,QuadraticBezierCurve3:hs,SplineCurve:gs}),vs=class extends Go{constructor(){super(),this.type=`CurvePath`,this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?`LineCurve`:`LineCurve3`;this.curves.push(new _s[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),i=0;for(;i<r.length;){if(r[i]>=n){let e=r[i]-n,a=this.curves[i],o=a.getLength(),s=o===0?0:1-e/o;return a.getPointAt(s,t)}i++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,i=this.curves;r<i.length;r++){let a=i[r],o=a.isEllipseCurve?e*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,s=a.getPoints(o);for(let e=0;e<s.length;e++){let r=s[e];n&&n.equals(r)||(t.push(r),n=r)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(n.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let n=this.curves[t];e.curves.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let n=e.curves[t];this.curves.push(new _s[n.type]().fromJSON(n))}return this}},ys=class extends vs{constructor(e){super(),this.type=`Path`,this.currentPoint=new U,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new fs(this.currentPoint.clone(),new U(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let i=new ms(this.currentPoint.clone(),new U(e,t),new U(n,r));return this.curves.push(i),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,i,a){let o=new us(this.currentPoint.clone(),new U(e,t),new U(n,r),new U(i,a));return this.curves.push(o),this.currentPoint.set(i,a),this}splineThru(e){let t=new gs([this.currentPoint.clone()].concat(e));return this.curves.push(t),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,i,a){let o=this.currentPoint.x,s=this.currentPoint.y;return this.absarc(e+o,t+s,n,r,i,a),this}absarc(e,t,n,r,i,a){return this.absellipse(e,t,n,n,r,i,a),this}ellipse(e,t,n,r,i,a,o,s){let c=this.currentPoint.x,l=this.currentPoint.y;return this.absellipse(e+c,t+l,n,r,i,a,o,s),this}absellipse(e,t,n,r,i,a,o,s){let c=new Ko(e,t,n,r,i,a,o,s);if(this.curves.length>0){let e=c.getPoint(0);e.equals(this.currentPoint)||this.lineTo(e.x,e.y)}this.curves.push(c);let l=c.getPoint(1);return this.currentPoint.copy(l),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},bs=class e extends Mn{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new wn(u,3)),this.setAttribute(`normal`,new wn(d,3)),this.setAttribute(`uv`,new wn(f,2));function _(){let a=new K,_=new K,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let e=0;e<r;e++)for(let t=0;t<i;t++){let n=m[t][e],r=m[t+1][e],i=m[t+1][e+1],a=m[t][e+1];l.push(n,r,a),l.push(r,i,a),v+=6}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new U,m=new K,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},xs=class e extends bs{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ss=class extends ys{constructor(e){super(e),this.uuid=le(),this.type=`Shape`,this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let n=this.holes[t];e.holes.push(n.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let n=e.holes[t];this.holes.push(new ys().fromJSON(n))}return this}},Cs={triangulate:function(e,t,n=2){let r=t&&t.length,i=r?t[0]*n:e.length,a=ws(e,0,i,n,!0),o=[];if(!a||a.next===a.prev)return o;let s,c,l,u,d,f,p;if(r&&(a=js(e,t,a,n)),e.length>80*n){s=l=e[0],c=u=e[1];for(let t=n;t<i;t+=n)d=e[t],f=e[t+1],d<s&&(s=d),f<c&&(c=f),d>l&&(l=d),f>u&&(u=f);p=Math.max(l-s,u-c),p=p===0?0:32767/p}return Es(a,o,n,s,c,p,0),o}};function ws(e,t,n,r,i){let a,o;if(i===ec(e,t,n,r)>0)for(a=t;a<n;a+=r)o=Zs(a,e[a],e[a+1],o);else for(a=n-r;a>=t;a-=r)o=Zs(a,e[a],e[a+1],o);return o&&Us(o,o.next)&&(Qs(o),o=o.next),o}function Ts(e,t){if(!e)return e;t||=e;let n=e,r;do if(r=!1,!n.steiner&&(Us(n,n.next)||Hs(n.prev,n,n.next)===0)){if(Qs(n),n=t=n.prev,n===n.next)break;r=!0}else n=n.next;while(r||n!==t);return t}function Es(e,t,n,r,i,a,o){if(!e)return;!o&&a&&Is(e,r,i,a);let s=e,c,l;for(;e.prev!==e.next;){if(c=e.prev,l=e.next,a?Os(e,r,i,a):Ds(e)){t.push(c.i/n|0),t.push(e.i/n|0),t.push(l.i/n|0),Qs(e),e=l.next,s=l.next;continue}if(e=l,e===s){o?o===1?(e=ks(Ts(e),t,n),Es(e,t,n,r,i,a,2)):o===2&&As(e,t,n,r,i,a):Es(Ts(e),t,n,r,i,a,1);break}}}function Ds(e){let t=e.prev,n=e,r=e.next;if(Hs(t,n,r)>=0)return!1;let i=t.x,a=n.x,o=r.x,s=t.y,c=n.y,l=r.y,u=i<a?i<o?i:o:a<o?a:o,d=s<c?s<l?s:l:c<l?c:l,f=i>a?i>o?i:o:a>o?a:o,p=s>c?s>l?s:l:c>l?c:l,m=r.next;for(;m!==t;){if(m.x>=u&&m.x<=f&&m.y>=d&&m.y<=p&&Bs(i,s,a,c,o,l,m.x,m.y)&&Hs(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Os(e,t,n,r){let i=e.prev,a=e,o=e.next;if(Hs(i,a,o)>=0)return!1;let s=i.x,c=a.x,l=o.x,u=i.y,d=a.y,f=o.y,p=s<c?s<l?s:l:c<l?c:l,m=u<d?u<f?u:f:d<f?d:f,h=s>c?s>l?s:l:c>l?c:l,g=u>d?u>f?u:f:d>f?d:f,_=Rs(p,m,t,n,r),v=Rs(h,g,t,n,r),y=e.prevZ,b=e.nextZ;for(;y&&y.z>=_&&b&&b.z<=v;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Bs(s,u,c,d,l,f,y.x,y.y)&&Hs(y.prev,y,y.next)>=0||(y=y.prevZ,b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Bs(s,u,c,d,l,f,b.x,b.y)&&Hs(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;y&&y.z>=_;){if(y.x>=p&&y.x<=h&&y.y>=m&&y.y<=g&&y!==i&&y!==o&&Bs(s,u,c,d,l,f,y.x,y.y)&&Hs(y.prev,y,y.next)>=0)return!1;y=y.prevZ}for(;b&&b.z<=v;){if(b.x>=p&&b.x<=h&&b.y>=m&&b.y<=g&&b!==i&&b!==o&&Bs(s,u,c,d,l,f,b.x,b.y)&&Hs(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function ks(e,t,n){let r=e;do{let i=r.prev,a=r.next.next;!Us(i,a)&&Ws(i,r,r.next,a)&&Js(i,a)&&Js(a,i)&&(t.push(i.i/n|0),t.push(r.i/n|0),t.push(a.i/n|0),Qs(r),Qs(r.next),r=e=a),r=r.next}while(r!==e);return Ts(r)}function As(e,t,n,r,i,a){let o=e;do{let e=o.next.next;for(;e!==o.prev;){if(o.i!==e.i&&Vs(o,e)){let s=Xs(o,e);o=Ts(o,o.next),s=Ts(s,s.next),Es(o,t,n,r,i,a,0),Es(s,t,n,r,i,a,0);return}e=e.next}o=o.next}while(o!==e)}function js(e,t,n,r){let i=[],a,o,s,c,l;for(a=0,o=t.length;a<o;a++)s=t[a]*r,c=a<o-1?t[a+1]*r:e.length,l=ws(e,s,c,r,!1),l===l.next&&(l.steiner=!0),i.push(zs(l));for(i.sort(Ms),a=0;a<i.length;a++)n=Ns(i[a],n);return n}function Ms(e,t){return e.x-t.x}function Ns(e,t){let n=Ps(e,t);if(!n)return t;let r=Xs(n,e);return Ts(r,r.next),Ts(n,n.next)}function Ps(e,t){let n=t,r=-1/0,i,a=e.x,o=e.y;do{if(o<=n.y&&o>=n.next.y&&n.next.y!==n.y){let e=n.x+(o-n.y)*(n.next.x-n.x)/(n.next.y-n.y);if(e<=a&&e>r&&(r=e,i=n.x<n.next.x?n:n.next,e===a))return i}n=n.next}while(n!==t);if(!i)return null;let s=i,c=i.x,l=i.y,u=1/0,d;n=i;do a>=n.x&&n.x>=c&&a!==n.x&&Bs(o<l?a:r,o,c,l,o<l?r:a,o,n.x,n.y)&&(d=Math.abs(o-n.y)/(a-n.x),Js(n,e)&&(d<u||d===u&&(n.x>i.x||n.x===i.x&&Fs(i,n)))&&(i=n,u=d)),n=n.next;while(n!==s);return i}function Fs(e,t){return Hs(e.prev,e,t.prev)<0&&Hs(t.next,e,e.next)<0}function Is(e,t,n,r){let i=e;do i.z===0&&(i.z=Rs(i.x,i.y,t,n,r)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==e);i.prevZ.nextZ=null,i.prevZ=null,Ls(i)}function Ls(e){let t,n,r,i,a,o,s,c,l=1;do{for(n=e,e=null,a=null,o=0;n;){for(o++,r=n,s=0,t=0;t<l&&(s++,r=r.nextZ,r);t++);for(c=l;s>0||c>0&&r;)s!==0&&(c===0||!r||n.z<=r.z)?(i=n,n=n.nextZ,s--):(i=r,r=r.nextZ,c--),a?a.nextZ=i:e=i,i.prevZ=a,a=i;n=r}a.nextZ=null,l*=2}while(o>1);return e}function Rs(e,t,n,r,i){return e=(e-n)*i|0,t=(t-r)*i|0,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,e|t<<1}function zs(e){let t=e,n=e;do(t.x<n.x||t.x===n.x&&t.y<n.y)&&(n=t),t=t.next;while(t!==e);return n}function Bs(e,t,n,r,i,a,o,s){return(i-o)*(t-s)>=(e-o)*(a-s)&&(e-o)*(r-s)>=(n-o)*(t-s)&&(n-o)*(a-s)>=(i-o)*(r-s)}function Vs(e,t){return e.next.i!==t.i&&e.prev.i!==t.i&&!qs(e,t)&&(Js(e,t)&&Js(t,e)&&Ys(e,t)&&(Hs(e.prev,e,t.prev)||Hs(e,t.prev,t))||Us(e,t)&&Hs(e.prev,e,e.next)>0&&Hs(t.prev,t,t.next)>0)}function Hs(e,t,n){return(t.y-e.y)*(n.x-t.x)-(t.x-e.x)*(n.y-t.y)}function Us(e,t){return e.x===t.x&&e.y===t.y}function Ws(e,t,n,r){let i=Ks(Hs(e,t,n)),a=Ks(Hs(e,t,r)),o=Ks(Hs(n,r,e)),s=Ks(Hs(n,r,t));return!!(i!==a&&o!==s||i===0&&Gs(e,n,t)||a===0&&Gs(e,r,t)||o===0&&Gs(n,e,r)||s===0&&Gs(n,t,r))}function Gs(e,t,n){return t.x<=Math.max(e.x,n.x)&&t.x>=Math.min(e.x,n.x)&&t.y<=Math.max(e.y,n.y)&&t.y>=Math.min(e.y,n.y)}function Ks(e){return e>0?1:e<0?-1:0}function qs(e,t){let n=e;do{if(n.i!==e.i&&n.next.i!==e.i&&n.i!==t.i&&n.next.i!==t.i&&Ws(n,n.next,e,t))return!0;n=n.next}while(n!==e);return!1}function Js(e,t){return Hs(e.prev,e,e.next)<0?Hs(e,t,e.next)>=0&&Hs(e,e.prev,t)>=0:Hs(e,t,e.prev)<0||Hs(e,e.next,t)<0}function Ys(e,t){let n=e,r=!1,i=(e.x+t.x)/2,a=(e.y+t.y)/2;do n.y>a!=n.next.y>a&&n.next.y!==n.y&&i<(n.next.x-n.x)*(a-n.y)/(n.next.y-n.y)+n.x&&(r=!r),n=n.next;while(n!==e);return r}function Xs(e,t){let n=new $s(e.i,e.x,e.y),r=new $s(t.i,t.x,t.y),i=e.next,a=t.prev;return e.next=t,t.prev=e,n.next=i,i.prev=n,r.next=n,n.prev=r,a.next=r,r.prev=a,r}function Zs(e,t,n,r){let i=new $s(e,t,n);return r?(i.next=r.next,i.prev=r,r.next.prev=i,r.next=i):(i.prev=i,i.next=i),i}function Qs(e){e.next.prev=e.prev,e.prev.next=e.next,e.prevZ&&(e.prevZ.nextZ=e.nextZ),e.nextZ&&(e.nextZ.prevZ=e.prevZ)}function $s(e,t,n){this.i=e,this.x=t,this.y=n,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function ec(e,t,n,r){let i=0;for(let a=t,o=n-r;a<n;a+=r)i+=(e[o]-e[a])*(e[a+1]+e[o+1]),o=a;return i}var tc=class e{static area(e){let t=e.length,n=0;for(let r=t-1,i=0;i<t;r=i++)n+=e[r].x*e[i].y-e[i].x*e[r].y;return n*.5}static isClockWise(t){return e.area(t)<0}static triangulateShape(e,t){let n=[],r=[],i=[];nc(e),rc(n,e);let a=e.length;t.forEach(nc);for(let e=0;e<t.length;e++)r.push(a),a+=t[e].length,rc(n,t[e]);let o=Cs.triangulate(n,r);for(let e=0;e<o.length;e+=3)i.push(o.slice(e,e+3));return i}};function nc(e){let t=e.length;t>2&&e[t-1].equals(e[0])&&e.pop()}function rc(e,t){for(let n=0;n<t.length;n++)e.push(t[n].x),e.push(t[n].y)}var ic=class e extends Mn{constructor(e=new Ss([new U(0,.5),new U(-.5,-.5),new U(.5,-.5)]),t=12){super(),this.type=`ShapeGeometry`,this.parameters={shapes:e,curveSegments:t};let n=[],r=[],i=[],a=[],o=0,s=0;if(Array.isArray(e)===!1)c(e);else for(let t=0;t<e.length;t++)c(e[t]),this.addGroup(o,s,t),o+=s,s=0;this.setIndex(n),this.setAttribute(`position`,new wn(r,3)),this.setAttribute(`normal`,new wn(i,3)),this.setAttribute(`uv`,new wn(a,2));function c(e){let o=r.length/3,c=e.extractPoints(t),l=c.shape,u=c.holes;tc.isClockWise(l)===!1&&(l=l.reverse());for(let e=0,t=u.length;e<t;e++){let t=u[e];tc.isClockWise(t)===!0&&(u[e]=t.reverse())}let d=tc.triangulateShape(l,u);for(let e=0,t=u.length;e<t;e++){let t=u[e];l=l.concat(t)}for(let e=0,t=l.length;e<t;e++){let t=l[e];r.push(t.x,t.y,0),i.push(0,0,1),a.push(t.x,t.y)}for(let e=0,t=d.length;e<t;e++){let t=d[e],r=t[0]+o,i=t[1]+o,a=t[2]+o;n.push(r,i,a),s+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return ac(t,e)}static fromJSON(t,n){let r=[];for(let e=0,i=t.shapes.length;e<i;e++){let i=n[t.shapes[e]];r.push(i)}return new e(r,t.curveSegments)}};function ac(e,t){if(t.shapes=[],Array.isArray(e))for(let n=0,r=e.length;n<r;n++){let r=e[n];t.shapes.push(r.uuid)}else t.shapes.push(e.uuid);return t}var oc=class e extends Mn{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new K,d=new K,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=0;f===0&&a===0?v=.5/t:f===n&&s===Math.PI&&(v=-.5/t);for(let n=0;n<=t;n++){let s=n/t;u.x=-e*Math.cos(r+s*i)*Math.sin(a+_*o),u.y=e*Math.cos(a+_*o),u.z=e*Math.sin(r+s*i)*Math.sin(a+_*o),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(s+v,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new wn(p,3)),this.setAttribute(`normal`,new wn(m,3)),this.setAttribute(`uv`,new wn(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},sc=class e extends Mn{constructor(e=new hs(new K(-1,-1,0),new K(-1,1,0),new K(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new K,s=new K,c=new U,l=new K,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute(`position`,new wn(u,3)),this.setAttribute(`normal`,new wn(d,3)),this.setAttribute(`uv`,new wn(f,2));function m(){for(let e=0;e<t;e++)h(e);h(i===!1?t:0),_(),g()}function h(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function g(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}function _(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new _s[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},cc=class extends _n{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:``},this.type=`MeshStandardMaterial`,this.color=new mn(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new mn(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new U(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function lc(e,t,n){return!e||!n&&e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function uc(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}var dc=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];validate_interval:{seek:{let a;linear_scan:{forward_scan:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break forward_scan;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break seek}a=t.length;break linear_scan}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break seek}a=n,n=0;break linear_scan}break validate_interval}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`call to abstract method`)}intervalChanged_(){}},fc=class extends dc{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:S,endingEnd:S}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case C:i=e,o=2*t-n;break;case w:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case C:a=e,s=2*n-t;break;case w:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},pc=class extends dc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},mc=class extends dc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},hc=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=lc(t,this.TimeBufferType),this.values=lc(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:lc(e.times,Array),values:lc(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new mc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new pc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new fc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case y:t=this.InterpolantFactoryMethodDiscrete;break;case b:t=this.InterpolantFactoryMethodLinear;break;case x:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return console.warn(`THREE.KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return y;case this.InterpolantFactoryMethodLinear:return b;case this.InterpolantFactoryMethodSmooth:return x}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(console.error(`THREE.KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(console.error(`THREE.KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){console.error(`THREE.KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){console.error(`THREE.KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&uc(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){console.error(`THREE.KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===x,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,r=new n(this.name,e,t);return r.createInterpolant=this.createInterpolant,r}};hc.prototype.TimeBufferType=Float32Array,hc.prototype.ValueBufferType=Float32Array,hc.prototype.DefaultInterpolation=b;var gc=class extends hc{};gc.prototype.ValueTypeName=`bool`,gc.prototype.ValueBufferType=Array,gc.prototype.DefaultInterpolation=y,gc.prototype.InterpolantFactoryMethodLinear=void 0,gc.prototype.InterpolantFactoryMethodSmooth=void 0;var _c=class extends hc{};_c.prototype.ValueTypeName=`color`;var vc=class extends hc{};vc.prototype.ValueTypeName=`number`;var yc=class extends dc{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Ye.slerpFlat(i,0,a,c-o,a,c,s);return i}},bc=class extends hc{InterpolantFactoryMethodLinear(e){return new yc(this.times,this.values,this.getValueSize(),e)}};bc.prototype.ValueTypeName=`quaternion`,bc.prototype.DefaultInterpolation=b,bc.prototype.InterpolantFactoryMethodSmooth=void 0;var xc=class extends hc{};xc.prototype.ValueTypeName=`string`,xc.prototype.ValueBufferType=Array,xc.prototype.DefaultInterpolation=y,xc.prototype.InterpolantFactoryMethodLinear=void 0,xc.prototype.InterpolantFactoryMethodSmooth=void 0;var Sc=class extends hc{};Sc.prototype.ValueTypeName=`vector`;var Cc=class extends Xt{constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new mn(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}},wc=class extends Cc{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new mn(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Tc=new Tt,Ec=new K,Dc=new K,Oc=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new U(512,512),this.map=null,this.mapPass=null,this.matrix=new Tt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new xr,this._frameExtents=new U(1,1),this._viewportCount=1,this._viewports=[new We(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;Ec.setFromMatrixPosition(e.matrixWorld),t.position.copy(Ec),Dc.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Dc),t.updateMatrixWorld(),Tc.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Tc),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Tc)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},kc=new Tt,Ac=new K,jc=new K,Mc=class extends Oc{constructor(){super(new lr(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new U(4,2),this._viewportCount=6,this._viewports=[new We(2,1,1,1),new We(0,1,1,1),new We(3,1,1,1),new We(1,1,1,1),new We(3,0,1,1),new We(1,0,1,1)],this._cubeDirections=[new K(1,0,0),new K(-1,0,0),new K(0,0,1),new K(0,0,-1),new K(0,1,0),new K(0,-1,0)],this._cubeUps=[new K(0,1,0),new K(0,1,0),new K(0,1,0),new K(0,1,0),new K(0,0,1),new K(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,r=this.matrix,i=e.distance||n.far;i!==n.far&&(n.far=i,n.updateProjectionMatrix()),Ac.setFromMatrixPosition(e.matrixWorld),n.position.copy(Ac),jc.copy(n.position),jc.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(jc),n.updateMatrixWorld(),r.makeTranslation(-Ac.x,-Ac.y,-Ac.z),kc.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(kc)}},Nc=class extends Cc{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new Mc}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},Pc=class extends Oc{constructor(){super(new Nr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Fc=class extends Cc{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Xt.DEFAULT_UP),this.updateMatrix(),this.target=new Xt,this.shadow=new Pc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},Ic=`\\[\\]\\.:\\/`,Lc=RegExp(`[\\[\\]\\.:\\/]`,`g`),Rc=`[^\\[\\]\\.:\\/]`,zc=`[^`+Ic.replace(`\\.`,``)+`]`,Bc=`((?:WC+[\\/:])*)`.replace(`WC`,Rc),Vc=`(WCOD+)?`.replace(`WCOD`,zc),Hc=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Rc),Uc=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Rc),Wc=RegExp(`^`+Bc+Vc+Hc+Uc+`$`),Gc=[`material`,`materials`,`bones`,`map`],Kc=class{constructor(e,t,n){let r=n||qc.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},qc=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Lc,``)}static parseTrackName(e){let t=Wc.exec(e);if(t===null)throw Error(`PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Gc.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn(`THREE.PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){console.error(`THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){console.error(`THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){console.error(`THREE.PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){console.error(`THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){console.error(`THREE.PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){console.error(`THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){let e=n.nodeName;console.error(`THREE.PropertyBinding: Trying to update property for track: `+e+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.needsUpdate===void 0?t.matrixWorldNeedsUpdate!==void 0&&(s=this.Versioning.MatrixWorldNeedsUpdate):s=this.Versioning.NeedsUpdate;let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){console.error(`THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};qc.Composite=Kc,qc.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},qc.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},qc.prototype.GetterByBindingType=[qc.prototype._getValue_direct,qc.prototype._getValue_array,qc.prototype._getValue_arrayElement,qc.prototype._getValue_toArray],qc.prototype.SetterByBindingTypeAndVersioning=[[qc.prototype._setValue_direct,qc.prototype._setValue_direct_setNeedsUpdate,qc.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[qc.prototype._setValue_array,qc.prototype._setValue_array_setNeedsUpdate,qc.prototype._setValue_array_setMatrixWorldNeedsUpdate],[qc.prototype._setValue_arrayElement,qc.prototype._setValue_arrayElement_setNeedsUpdate,qc.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[qc.prototype._setValue_fromArray,qc.prototype._setValue_fromArray_setNeedsUpdate,qc.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Jc=class{constructor(e,t,n=0,r=1/0){this.ray=new wt(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new It,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error(`THREE.Raycaster: Unsupported camera type: `+t.type)}intersectObject(e,t=!0,n=[]){return Xc(e,this,n,t),n.sort(Yc),n}intersectObjects(e,t=!0,n=[]){for(let r=0,i=e.length;r<i;r++)Xc(e[r],this,n,t);return n.sort(Yc),n}};function Yc(e,t){return e.distance-t.distance}function Xc(e,t,n,r){if(e.layers.test(t.layers)&&e.raycast(t,n),r===!0){let r=e.children;for(let e=0,i=r.length;e<i;e++)Xc(r[e],t,n,!0)}}var Zc=class{constructor(e=1,t=0,n=0){return this.radius=e,this.phi=t,this.theta=n,this}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){let e=1e-6;return this.phi=Math.max(e,Math.min(Math.PI-e,this.phi)),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(I(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`159`}})),typeof window<`u`&&(window.__THREE__?console.warn(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`159`);var Qc={type:`change`},$c={type:`start`},el={type:`end`},tl=new wt,nl=new vr,rl=Math.cos(70*we.DEG2RAD),il=class extends ae{constructor(n,r){super(),this.object=n,this.domElement=r,this.domElement.style.touchAction=`none`,this.enabled=!0,this.target=new K,this.cursor=new K,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:`ArrowLeft`,UP:`ArrowUp`,RIGHT:`ArrowRight`,BOTTOM:`ArrowDown`},this.mouseButtons={LEFT:e.ROTATE,MIDDLE:e.DOLLY,RIGHT:e.PAN},this.touches={ONE:t.ROTATE,TWO:t.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return c.phi},this.getAzimuthalAngle=function(){return c.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(e){e.addEventListener(`keydown`,ye),this._domElementKeyEvents=e},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener(`keydown`,ye),this._domElementKeyEvents=null},this.saveState=function(){i.target0.copy(i.target),i.position0.copy(i.object.position),i.zoom0=i.object.zoom},this.reset=function(){i.target.copy(i.target0),i.object.position.copy(i.position0),i.object.zoom=i.zoom0,i.object.updateProjectionMatrix(),i.dispatchEvent(Qc),i.update(),o=a.NONE},this.update=function(){let e=new K,t=new Ye().setFromUnitVectors(n.up,new K(0,1,0)),r=t.clone().invert(),f=new K,p=new Ye,m=new K,h=2*Math.PI;return function(g=null){let _=i.object.position;e.copy(_).sub(i.target),e.applyQuaternion(t),c.setFromVector3(e),i.autoRotate&&o===a.NONE&&O(E(g)),i.enableDamping?(c.theta+=l.theta*i.dampingFactor,c.phi+=l.phi*i.dampingFactor):(c.theta+=l.theta,c.phi+=l.phi);let v=i.minAzimuthAngle,y=i.maxAzimuthAngle;isFinite(v)&&isFinite(y)&&(v<-Math.PI?v+=h:v>Math.PI&&(v-=h),y<-Math.PI?y+=h:y>Math.PI&&(y-=h),v<=y?c.theta=Math.max(v,Math.min(y,c.theta)):c.theta=c.theta>(v+y)/2?Math.max(v,c.theta):Math.min(y,c.theta)),c.phi=Math.max(i.minPolarAngle,Math.min(i.maxPolarAngle,c.phi)),c.makeSafe(),i.enableDamping===!0?i.target.addScaledVector(d,i.dampingFactor):i.target.add(d),i.target.sub(i.cursor),i.target.clampLength(i.minTargetRadius,i.maxTargetRadius),i.target.add(i.cursor),i.zoomToCursor&&C||i.object.isOrthographicCamera?c.radius=ne(c.radius):c.radius=ne(c.radius*u),e.setFromSpherical(c),e.applyQuaternion(r),_.copy(i.target).add(e),i.object.lookAt(i.target),i.enableDamping===!0?(l.theta*=1-i.dampingFactor,l.phi*=1-i.dampingFactor,d.multiplyScalar(1-i.dampingFactor)):(l.set(0,0,0),d.set(0,0,0));let b=!1;if(i.zoomToCursor&&C){let t=null;if(i.object.isPerspectiveCamera){let n=e.length();t=ne(n*u);let r=n-t;i.object.position.addScaledVector(x,r),i.object.updateMatrixWorld()}else if(i.object.isOrthographicCamera){let n=new K(S.x,S.y,0);n.unproject(i.object),i.object.zoom=Math.max(i.minZoom,Math.min(i.maxZoom,i.object.zoom/u)),i.object.updateProjectionMatrix(),b=!0;let r=new K(S.x,S.y,0);r.unproject(i.object),i.object.position.sub(r).add(n),i.object.updateMatrixWorld(),t=e.length()}else console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled.`),i.zoomToCursor=!1;t!==null&&(this.screenSpacePanning?i.target.set(0,0,-1).transformDirection(i.object.matrix).multiplyScalar(t).add(i.object.position):(tl.origin.copy(i.object.position),tl.direction.set(0,0,-1).transformDirection(i.object.matrix),Math.abs(i.object.up.dot(tl.direction))<rl?n.lookAt(i.target):(nl.setFromNormalAndCoplanarPoint(i.object.up,i.target),tl.intersectPlane(nl,i.target))))}else i.object.isOrthographicCamera&&(i.object.zoom=Math.max(i.minZoom,Math.min(i.maxZoom,i.object.zoom/u)),i.object.updateProjectionMatrix(),b=!0);return u=1,C=!1,b||f.distanceToSquared(i.object.position)>s||8*(1-p.dot(i.object.quaternion))>s||m.distanceToSquared(i.target)>0?(i.dispatchEvent(Qc),f.copy(i.object.position),p.copy(i.object.quaternion),m.copy(i.target),!0):!1}}(),this.dispose=function(){i.domElement.removeEventListener(`contextmenu`,Se),i.domElement.removeEventListener(`pointerdown`,R),i.domElement.removeEventListener(`pointercancel`,B),i.domElement.removeEventListener(`wheel`,ve),i.domElement.removeEventListener(`pointermove`,z),i.domElement.removeEventListener(`pointerup`,B),i._domElementKeyEvents!==null&&(i._domElementKeyEvents.removeEventListener(`keydown`,ye),i._domElementKeyEvents=null)};let i=this,a={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},o=a.NONE,s=1e-6,c=new Zc,l=new Zc,u=1,d=new K,f=new U,p=new U,m=new U,h=new U,g=new U,_=new U,v=new U,y=new U,b=new U,x=new K,S=new U,C=!1,w=[],T={};function E(e){return e===null?2*Math.PI/60/60*i.autoRotateSpeed:2*Math.PI/60*i.autoRotateSpeed*e}function D(){return .95**i.zoomSpeed}function O(e){l.theta-=e}function k(e){l.phi-=e}let A=function(){let e=new K;return function(t,n){e.setFromMatrixColumn(n,0),e.multiplyScalar(-t),d.add(e)}}(),j=function(){let e=new K;return function(t,n){i.screenSpacePanning===!0?e.setFromMatrixColumn(n,1):(e.setFromMatrixColumn(n,0),e.crossVectors(i.object.up,e)),e.multiplyScalar(t),d.add(e)}}(),ee=function(){let e=new K;return function(t,n){let r=i.domElement;if(i.object.isPerspectiveCamera){let a=i.object.position;e.copy(a).sub(i.target);let o=e.length();o*=Math.tan(i.object.fov/2*Math.PI/180),A(2*t*o/r.clientHeight,i.object.matrix),j(2*n*o/r.clientHeight,i.object.matrix)}else i.object.isOrthographicCamera?(A(t*(i.object.right-i.object.left)/i.object.zoom/r.clientWidth,i.object.matrix),j(n*(i.object.top-i.object.bottom)/i.object.zoom/r.clientHeight,i.object.matrix)):(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - pan disabled.`),i.enablePan=!1)}}();function M(e){i.object.isPerspectiveCamera||i.object.isOrthographicCamera?u/=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),i.enableZoom=!1)}function te(e){i.object.isPerspectiveCamera||i.object.isOrthographicCamera?u*=e:(console.warn(`WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled.`),i.enableZoom=!1)}function N(e){if(!i.zoomToCursor)return;C=!0;let t=i.domElement.getBoundingClientRect(),n=e.clientX-t.left,r=e.clientY-t.top,a=t.width,o=t.height;S.x=n/a*2-1,S.y=-(r/o)*2+1,x.set(S.x,S.y,1).unproject(i.object).sub(i.object.position).normalize()}function ne(e){return Math.max(i.minDistance,Math.min(i.maxDistance,e))}function P(e){f.set(e.clientX,e.clientY)}function re(e){N(e),v.set(e.clientX,e.clientY)}function ie(e){h.set(e.clientX,e.clientY)}function ae(e){p.set(e.clientX,e.clientY),m.subVectors(p,f).multiplyScalar(i.rotateSpeed);let t=i.domElement;O(2*Math.PI*m.x/t.clientHeight),k(2*Math.PI*m.y/t.clientHeight),f.copy(p),i.update()}function F(e){y.set(e.clientX,e.clientY),b.subVectors(y,v),b.y>0?M(D()):b.y<0&&te(D()),v.copy(y),i.update()}function oe(e){g.set(e.clientX,e.clientY),_.subVectors(g,h).multiplyScalar(i.panSpeed),ee(_.x,_.y),h.copy(g),i.update()}function se(e){N(e),e.deltaY<0?te(D()):e.deltaY>0&&M(D()),i.update()}function ce(e){let t=!1;switch(e.code){case i.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?k(2*Math.PI*i.rotateSpeed/i.domElement.clientHeight):ee(0,i.keyPanSpeed),t=!0;break;case i.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?k(-2*Math.PI*i.rotateSpeed/i.domElement.clientHeight):ee(0,-i.keyPanSpeed),t=!0;break;case i.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?O(2*Math.PI*i.rotateSpeed/i.domElement.clientHeight):ee(i.keyPanSpeed,0),t=!0;break;case i.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?O(-2*Math.PI*i.rotateSpeed/i.domElement.clientHeight):ee(-i.keyPanSpeed,0),t=!0}t&&(e.preventDefault(),i.update())}function le(){if(w.length===1)f.set(w[0].pageX,w[0].pageY);else{let e=.5*(w[0].pageX+w[1].pageX),t=.5*(w[0].pageY+w[1].pageY);f.set(e,t)}}function I(){if(w.length===1)h.set(w[0].pageX,w[0].pageY);else{let e=.5*(w[0].pageX+w[1].pageX),t=.5*(w[0].pageY+w[1].pageY);h.set(e,t)}}function ue(){let e=w[0].pageX-w[1].pageX,t=w[0].pageY-w[1].pageY,n=Math.sqrt(e*e+t*t);v.set(0,n)}function de(){i.enableZoom&&ue(),i.enablePan&&I()}function fe(){i.enableZoom&&ue(),i.enableRotate&&le()}function pe(e){if(w.length==1)p.set(e.pageX,e.pageY);else{let t=W(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);p.set(n,r)}m.subVectors(p,f).multiplyScalar(i.rotateSpeed);let t=i.domElement;O(2*Math.PI*m.x/t.clientHeight),k(2*Math.PI*m.y/t.clientHeight),f.copy(p)}function me(e){if(w.length===1)g.set(e.pageX,e.pageY);else{let t=W(e),n=.5*(e.pageX+t.x),r=.5*(e.pageY+t.y);g.set(n,r)}_.subVectors(g,h).multiplyScalar(i.panSpeed),ee(_.x,_.y),h.copy(g)}function L(e){let t=W(e),n=e.pageX-t.x,r=e.pageY-t.y,a=Math.sqrt(n*n+r*r);y.set(0,a),b.set(0,(y.y/v.y)**+i.zoomSpeed),M(b.y),v.copy(y)}function he(e){i.enableZoom&&L(e),i.enablePan&&me(e)}function ge(e){i.enableZoom&&L(e),i.enableRotate&&pe(e)}function R(e){i.enabled!==!1&&(w.length===0&&(i.domElement.setPointerCapture(e.pointerId),i.domElement.addEventListener(`pointermove`,z),i.domElement.addEventListener(`pointerup`,B)),Ce(e),e.pointerType===`touch`?be(e):V(e))}function z(e){i.enabled!==!1&&(e.pointerType===`touch`?xe(e):_e(e))}function B(e){H(e),w.length===0&&(i.domElement.releasePointerCapture(e.pointerId),i.domElement.removeEventListener(`pointermove`,z),i.domElement.removeEventListener(`pointerup`,B)),i.dispatchEvent(el),o=a.NONE}function V(t){let n;switch(t.button){case 0:n=i.mouseButtons.LEFT;break;case 1:n=i.mouseButtons.MIDDLE;break;case 2:n=i.mouseButtons.RIGHT;break;default:n=-1}switch(n){case e.DOLLY:if(i.enableZoom===!1)return;re(t),o=a.DOLLY;break;case e.ROTATE:if(t.ctrlKey||t.metaKey||t.shiftKey){if(i.enablePan===!1)return;ie(t),o=a.PAN}else{if(i.enableRotate===!1)return;P(t),o=a.ROTATE}break;case e.PAN:if(t.ctrlKey||t.metaKey||t.shiftKey){if(i.enableRotate===!1)return;P(t),o=a.ROTATE}else{if(i.enablePan===!1)return;ie(t),o=a.PAN}break;default:o=a.NONE}o!==a.NONE&&i.dispatchEvent($c)}function _e(e){switch(o){case a.ROTATE:if(i.enableRotate===!1)return;ae(e);break;case a.DOLLY:if(i.enableZoom===!1)return;F(e);break;case a.PAN:if(i.enablePan===!1)return;oe(e)}}function ve(e){i.enabled!==!1&&i.enableZoom!==!1&&o===a.NONE&&(e.preventDefault(),i.dispatchEvent($c),se(e),i.dispatchEvent(el))}function ye(e){i.enabled!==!1&&i.enablePan!==!1&&ce(e)}function be(e){switch(we(e),w.length){case 1:switch(i.touches.ONE){case t.ROTATE:if(i.enableRotate===!1)return;le(),o=a.TOUCH_ROTATE;break;case t.PAN:if(i.enablePan===!1)return;I(),o=a.TOUCH_PAN;break;default:o=a.NONE}break;case 2:switch(i.touches.TWO){case t.DOLLY_PAN:if(i.enableZoom===!1&&i.enablePan===!1)return;de(),o=a.TOUCH_DOLLY_PAN;break;case t.DOLLY_ROTATE:if(i.enableZoom===!1&&i.enableRotate===!1)return;fe(),o=a.TOUCH_DOLLY_ROTATE;break;default:o=a.NONE}break;default:o=a.NONE}o!==a.NONE&&i.dispatchEvent($c)}function xe(e){switch(we(e),o){case a.TOUCH_ROTATE:if(i.enableRotate===!1)return;pe(e),i.update();break;case a.TOUCH_PAN:if(i.enablePan===!1)return;me(e),i.update();break;case a.TOUCH_DOLLY_PAN:if(i.enableZoom===!1&&i.enablePan===!1)return;he(e),i.update();break;case a.TOUCH_DOLLY_ROTATE:if(i.enableZoom===!1&&i.enableRotate===!1)return;ge(e),i.update();break;default:o=a.NONE}}function Se(e){i.enabled!==!1&&e.preventDefault()}function Ce(e){w.push(e)}function H(e){delete T[e.pointerId];for(let t=0;t<w.length;t++)if(w[t].pointerId==e.pointerId){w.splice(t,1);return}}function we(e){let t=T[e.pointerId];t===void 0&&(t=new U,T[e.pointerId]=t),t.set(e.pageX,e.pageY)}function W(e){let t=e.pointerId===w[0].pointerId?w[1]:w[0];return T[t.pointerId]}i.domElement.addEventListener(`contextmenu`,Se),i.domElement.addEventListener(`pointerdown`,R),i.domElement.addEventListener(`pointercancel`,B),i.domElement.addEventListener(`wheel`,ve,{passive:!1}),this.update()}},al=new Set([`BP3-FMA49001`,`BP3-FMA49002`,`BP3-FMA49004`,`BP3-FMA49005`,`BP3-FMA49007`,`BP3-FMA49008`,`BP3-FMA49012`,`BP3-FMA49013`,`BP3-FMA49022`,`BP3-FMA49023`,`BP3-FMA49024`,`BP3-FMA49025`,`BP3-FMA46835`,`BP3-FMA46836`]),ol={bones:{name:`Bones & landmarks`,color:`#e2d4b9`},teeth:{name:`Permanent dentition`,color:`#fff7e4`},gingiva:{name:`Gingiva`,color:`#c78286`},soft:{name:`Tongue & floor of mouth`,color:`#b85d62`},glands:{name:`Salivary glands`,color:`#cca770`},neck:{name:`Cervical spine`,color:`#c6c1b0`},muscles:{name:`Muscles`,color:`#ad5955`},arteries:{name:`Arteries`,color:`#be4845`},veins:{name:`Veins`,color:`#527aaa`},nerves:{name:`Nerves`,color:`#d5b64e`},brain:{name:`Brain & meninges`,color:`#d4b2ad`},eyes:{name:`Eyes & ears`,color:`#a0bbb9`},airway:{name:`Airway & pharynx`,color:`#c68d83`},skin:{name:`Skin`,color:`#d8b8a4`}},sl={mandible:[`Mandible anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK532292/`],teeth:[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`],joint:[`Temporomandibular joint anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK538486/`],muscles:[`Masticatory system: anatomy and function`,`https://www.ncbi.nlm.nih.gov/books/NBK557988/`]};function cl(e){if(!/tooth/i.test(e))return null;let t=/Right upper/i.test(e)?1:/Left upper/i.test(e)?2:/Left lower/i.test(e)?3:4,n=/central/i.test(e)?1:/lateral/i.test(e)?2:/canine/i.test(e)?3:/first.*premolar/i.test(e)?4:/second.*premolar/i.test(e)?5:/first.*molar/i.test(e)?6:/second.*molar/i.test(e)?7:null;return n?t*10+n:null}function ll(e){return e.name.replace(`secondary `,`permanent `)}var ul=[{id:`mandible`,title:`The mandible`,subtitle:`Body, ramus & neurovascular relationships`,match:/^Mandible$/i,overview:`The mandible forms the lower jaw. Its body supports the lower teeth, and its paired rami extend toward the temporomandibular joints.`,student:`Rotate to the medial surface of the ramus. Find the mandibular foramen, then compare its location with the mental foramen on the body.`,dentist:`Relate the mandibular canal to the tooth-bearing body. The inferior alveolar nerve travels within it; individual anatomy must be assessed separately.`,specialist:`Compare the angle, ramus, coronoid process, and condylar process from several views. This surface model does not resolve the nerve or patient-specific canal relationships.`,source:`mandible`},{id:`dentition`,title:`Permanent dentition`,subtitle:`Tooth identity & FDI notation`,match:/tooth/i,overview:`Incisors, canines, premolars, and molars have different crown forms. Select a tooth to see its FDI two-digit identifier.`,student:`In FDI notation, the first digit identifies the quadrant from the patient’s perspective: upper right 1, upper left 2, lower left 3, lower right 4. The second counts from the midline.`,dentist:`Compare crown contours and positions across the arches. This reference contains 28 permanent teeth; third molars and primary dentition are absent.`,specialist:`The meshes show external form. They do not model pulp spaces, root canals, periodontal ligament, or occlusal contact measurements.`,source:`teeth`},{id:`maxilla`,title:`The maxilla`,subtitle:`Upper arch & facial skeleton`,match:/maxilla/i,overview:`The paired maxillae support the upper dentition. Explore their relationship to the neighboring facial bones and the upper arch.`,student:`Select each maxilla, then view the skull from below to examine its contribution to the bony palate.`,dentist:`Compare the upper tooth roots and surrounding bone using the transparency control. This is an anatomical reference, not a radiographic reconstruction.`,specialist:`Isolate a maxilla to examine its surfaces. Sinus mucosa and patient-specific bone dimensions are not represented.`,source:`muscles`},{id:`tmj`,title:`TMJ: bony relationships`,subtitle:`Condylar process & temporal bone`,match:/Mandible|temporal bone/i,overview:`The temporomandibular joint connects the mandible to the temporal bone. Its movement combines rotation and translation.`,student:`Compare the mandibular condyle and the temporal bone from a lateral view. The articular disc and capsule are not included in this model.`,dentist:`Use the bony view to orient yourself before studying joint soft tissues. Static geometry cannot demonstrate disc displacement or jaw mechanics.`,specialist:`Inspect both sides of the joint. No joint-space measurements, dynamic occlusion, or diagnostic interpretation are provided.`,source:`joint`},{id:`floor`,title:`Floor of the mouth`,subtitle:`Tongue, muscles & glands`,match:/mylohyoid|geniohyoid|genioglossus|hyoglossus|Tongue|sublingual|submandibular/i,overview:`Explore the tongue and the paired structures beneath it. Toggle the mandible off to reveal the floor-of-mouth assembly.`,student:`Identify the mylohyoid and compare it with the geniohyoid. Use selection and isolation to distinguish neighboring structures.`,dentist:`Locate the sublingual and submandibular glands in the reference assembly. Ducts and adjacent dental nerves are not included.`,specialist:`Compare the visible muscle and gland boundaries. Fascial spaces, infection pathways, and surgical planes are not segmented.`,source:`muscles`}],dl=[{prompt:`Which structure forms the lower jaw?`,choices:[`Mandible`,`Maxilla`,`Zygomatic bone`,`Vomer`],answer:0,why:`The mandible is the lower jaw and supports the lower dentition.`,topic:`mandible`},{prompt:`What is the FDI number of the permanent upper right central incisor?`,choices:[`21`,`11`,`41`,`12`],answer:1,why:`Quadrant 1 is upper right; position 1 is the central incisor. Sides are the patient’s.`,topic:`dentition`},{prompt:`Which bone articulates with the mandibular condyle?`,choices:[`Parietal bone`,`Frontal bone`,`Temporal bone`,`Nasal bone`],answer:2,why:`The temporal bone and mandibular condyle form the bony components of the TMJ.`,topic:`tmj`},{prompt:`Which nerve travels in the mandibular canal?`,choices:[`Optic nerve`,`Facial nerve`,`Hypoglossal nerve`,`Inferior alveolar nerve`],answer:3,why:`The inferior alveolar nerve runs within the mandibular canal. It is not segmented in this model.`,topic:`mandible`},{prompt:`FDI 36 identifies which permanent tooth?`,choices:[`Upper left first molar`,`Lower left first molar`,`Lower right first molar`,`Lower left second molar`],answer:1,why:`Quadrant 3 is lower left; position 6 is the first molar.`,topic:`dentition`},{prompt:`Which teeth are absent from this reference model?`,choices:[`Canines`,`Central incisors`,`Third molars`,`First premolars`],answer:2,why:`The model includes 28 permanent teeth, without third molars. This describes the dataset, not every adult dentition.`,topic:`dentition`},{prompt:`What is the usual progression of untreated dental caries?`,choices:[`Pulp necrosis, then enamel caries, then a periapical lesion`,`Enamel caries, then dentin involvement, then pulpal inflammation`,`Periapical lesion, then caries, then pulpitis`,`Cementum loss, then enamel gain, then pulp healing`],answer:1,why:`Caries advances through enamel into dentin toward the pulp; pulpal inflammation can progress to necrosis and periapical change. This describes typical patterns, not a diagnosis.`,topic:`dentition`},{prompt:`Which finding suggests irreversible rather than reversible pulpitis in teaching descriptions?`,choices:[`Pain that lingers after the stimulus is removed`,`Discomfort that fades within seconds`,`Sensitivity only to cold`,`No response to any stimulus ever`],answer:0,why:`Lingering pain after stimulus removal is the classic teaching sign of irreversible change; only clinical testing separates them in a patient.`,topic:`dentition`},{prompt:`A draining sinus tract near a tooth apex most often suggests which origin?`,choices:[`Periapical (endodontic) origin`,`Eruption of a neighboring tooth`,`Physiologic tooth mobility`,`Normal gingival contour`],answer:0,why:`A tract near the apex typically drains a periapical infection; confirmation needs clinical and radiographic assessment.`,topic:`dentition`},{prompt:`Which mucosal finding is a referral red flag in teaching material?`,choices:[`Linea alba along the bite line`,`Fordyce spots on the cheek`,`A red patch that does not rub off`,`Physiologic pigmentation`],answer:2,why:`Persistent red patches need prompt specialist assessment; this atlas cannot assess lesions.`,topic:`dentition`},{prompt:`Which material sets by acid-base reaction and is often used as an interim restoration?`,choices:[`Resin composite`,`Glass ionomer cement`,`Gold alloy`,`Amalgam`],answer:1,why:`Glass ionomer sets by acid-base reaction, adheres chemically, and releases fluoride — but it is weaker, so it often serves interim, cervical, or pediatric uses.`,topic:`dentition`},{prompt:`What is the teaching order of root canal treatment steps?`,choices:[`Obturation, access, then shaping`,`Access, working length with cleaning and shaping, then obturation`,`Crown placement, access, then irrigation`,`Extraction, obturation, then access`],answer:1,why:`Straight-line access first, then working-length determination with cleaning and shaping under sodium hypochlorite irrigation, then obturation with gutta-percha and sealer.`,topic:`dentition`},{prompt:`Why do posterior teeth often receive cuspal coverage after root canal treatment?`,choices:[`To whiten the tooth`,`To protect against fracture from masticatory load`,`To close the access cavity only`,`Coverage is never indicated after treatment`],answer:1,why:`Treated posteriors lose structural integrity under heavy load, so crowns or onlays provide cuspal coverage against fracture.`,topic:`dentition`},{prompt:`What does the ferrule concept require in teaching descriptions?`,choices:[`No tooth structure above the gum`,`A post in every root canal`,`Roughly 2 mm of sound circumferential tooth above the margin`,`Extraction of the treated tooth`],answer:2,why:`About 2 mm of circumferential ferrule resists fracture; a post only retains the core. It is a planning concept, not a measurement from these meshes.`,topic:`dentition`},{prompt:`Which Winter angulation tilts the third-molar crown toward the second molar?`,choices:[`Distoangular`,`Mesioangular`,`Vertical`,`Horizontal`],answer:1,why:`Mesioangular crowns lean mesially toward the second molar — the commonest mandibular impaction pattern as usually taught.`,topic:`dentition`},{prompt:`What do Pell and Gregory classes I–III gauge?`,choices:[`Root number`,`Available ramus space`,`Canal curvature`,`Patient age`],answer:1,why:`Classes I–III gauge how much ramus space the crown has; positions A–C separately gauge depth. Tighter and deeper means harder surgery.`,topic:`dentition`},{prompt:`Why do lower third-molar roots get special imaging before extraction?`,choices:[`They are always fused`,`Their proximity to the inferior alveolar nerve`,`They never need sectioning`,`Upper teeth need none`],answer:1,why:`Root-to-canal proximity threatens the inferior alveolar nerve, so imaging decides technique — sectioning versus coronectomy versus referral.`,topic:`dentition`},{prompt:`On a bitewing radiograph, caries reads as what?`,choices:[`Radiopacity`,`Radiolucency`,`Unchanged density`,`Metal artifact`],answer:1,why:`Demineralized tissue attenuates less radiation, so lesions read dark. Films underestimate depth, so the clinic rules.`,topic:`dentition`}],fl=[`bones`,`neck`,`muscles`,`teeth`,`gingiva`,`soft`,`glands`,`arteries`,`veins`,`nerves`,`brain`,`eyes`,`airway`,`skin`],pl=e=>e.group===`neck`?`bones`:e.group;function ml(e){let t=fl.filter(e=>e!==`neck`),n=t.indexOf(pl(e))/t.length*Math.PI*2;return[Math.sin(n)*.095,0,Math.cos(n)*.095]}function hl(e,t=1){let n=e.map(e=>({id:e.id,tissue:pl(e),width:Math.max(.006,e.bounds[1][0]-e.bounds[0][0])+.009,height:Math.max(.006,e.bounds[1][1]-e.bounds[0][1])+.009})),r=n.reduce((e,t)=>e+t.width*t.height,0),i=Math.max(.03,...n.map(e=>e.width),Math.sqrt(r*Math.max(.4,Math.min(1.8,t)))*1.18);n.sort((e,t)=>fl.indexOf(e.tissue)-fl.indexOf(t.tissue)||t.height-e.height||e.id.localeCompare(t.id));let a=new Map,o=0,s=0,c=0,l=0,u;for(let e of n)o>0&&(e.tissue!==u||o+e.width>i)&&(o=0,s+=c,c=0),u=e.tissue,a.set(e.id,{x:o+e.width/2,y:-s-e.height/2,width:e.width,height:e.height}),o+=e.width,l=Math.max(l,o),c=Math.max(c,e.height);let d=s+c;for(let e of a.values())e.x-=l/2,e.y+=d/2;return{cells:a,width:l,height:d}}var gl=-1,_l=1,vl={trunk:.0013,branch:8e-4,twig:5e-4,majorArtery:.0019,artery:.0012,smallArtery:8e-4,vein:.0022,duct:9e-4},yl=e=>new K(e[0],e[1],e[2]),bl=(e,t,n=.5)=>e.map((e,r)=>e+(t[r]-e)*n),Y=(e,t=0,n=0,r=0)=>[e[0]+t,e[1]+n,e[2]+r];function xl(e,t,n){let r=null,i=-1/0;for(let a of e){if(!t(a))continue;let e=n(a);e>i&&(i=e,r=a)}return r}function Sl(e,t){let n=new Map(e.map(e=>[e.id,e])),r=t=>e.find(e=>t.test(e.name)),i=new Map;for(let t of e){let e=cl(t.name);e&&i.set(e,t.bounds)}if(i.size===0)throw Error(`Schematic anatomy needs the source teeth for its anchors`);let a=e=>{let t=[...i].filter(([t])=>t<30===e).map(([,e])=>e),n=t.reduce((e,[t,n])=>[e[0]+(t[0]+n[0])/2,e[1]+(t[2]+n[2])/2],[0,0]);return[n[0]/t.length,n[1]/t.length]},o=a(!0),s=a(!1),c=e=>{let t=i.get(e);if(!t)throw RangeError(`No source tooth ${e} to anchor against`);let[n,r]=t,o=e<30,s=(n[0]+r[0])/2,c=(n[2]+r[2])/2,l=a(o),u=[s-l[0],c-l[1]],d=Math.hypot(u[0],u[1])||1;return{apex:[s,o?r[1]:n[1],c],crown:[s,o?n[1]:r[1],c],center:[s,(n[1]+r[1])/2,c],buccal:(e=0)=>[s+u[0]/d*((r[0]-n[0])/2+e),(n[1]+r[1])/2,c+u[1]/d*((r[2]-n[2])/2+e)],lingual:(e=0)=>[s-u[0]/d*((r[0]-n[0])/2+e),(n[1]+r[1])/2,c-u[1]/d*((r[2]-n[2])/2+e)]}},l=n.get(`FJ3289`);if(!l)throw Error(`Schematic anatomy needs the mandible mesh`);let u=t(l),d=e=>t=>e<0?t[0]<-.015:t[0]>.015,f=e=>xl(u,d(e),e=>e[1]),p=e=>{let t=f(e);return xl(u,n=>d(e)(n)&&n[2]>t[2]+.01,e=>e[1])},m=Math.max(c(37).crown[1],c(47).crown[1]),h=e=>{let t=xl(u,t=>d(e)(t)&&Math.abs(t[1]-m)<.005&&t[2]>-.004&&t[2]<.018,e=>-Math.abs(e[0]))||[e*.034,m,.012];return[t[0]-e*.0015,t[1],t[2]]},g=e=>xl(u,d(e),e=>-e[2]),_=e=>xl(u,t=>d(e)(t)&&t[2]<.02,e=>-e[1]),v=e=>{let t=c(e<0?44:34),n=c(e<0?45:35),r=(t.apex[2]+n.apex[2])/2,i=Math.min(t.apex[1],n.apex[1])-.0022,a=xl(u,t=>d(e)(t)&&Math.abs(t[2]-r)<.005&&Math.abs(t[1]-i)<.006,e=>Math.abs(e[0]));return a?[a[0],i,r]:[e*.022,i,r]},y=e=>{let t=c(e<0?46:36).apex[2];return xl(u,n=>d(e)(n)&&Math.abs(n[2]-t)<.006,e=>-e[1])||[e*.03,1.505,t]},b=e=>n.get(e<0?`FJ3375`:`FJ3269`),x=e=>b(e).bounds,S=e=>n.get(e<0?`FJ3386`:`FJ3281`),C=e=>n.get(e<0?`FJ3392`:`FJ3287`),w=e=>{let t=c(e<0?13:23),[,n]=x(e);return[t.apex[0]*1.05,n[1]-.009,t.apex[2]-.002]},T=e=>{let t=c(e<0?17:27),r=n.get(e<0?`FJ3379`:`FJ3273`);return[t.lingual(.004)[0],r.bounds[0][1]+.001,t.apex[2]+.002]},E=()=>{let e=c(11);return[0,n.get(`FJ3379`).bounds[0][1]+.003,e.lingual(.005)[2]]},D=e=>{let t=c(e<0?17:27),[n]=x(e);return[t.center[0],t.apex[1]+.002,n[2]+.002]},O=e=>{let t=D(e);return[t[0]*.86,t[1]+.005,t[2]-.008]},k=e=>{let t=O(e);return[t[0]*.92,t[1]+.014,t[2]-.012]},A=e=>{let[t]=S(e).bounds,n=f(e);return[n[0]*1.18,n[1]-.012,t[2]+.014]},j=e=>{let[t,r]=n.get(e<0?`FJ3564`:`FJ3483`).bounds;return[(t[0]+r[0])/2,r[1],(t[2]+r[2])/2]},ee=e=>n.get(e<0?`FJ2768`:`FJ2766`),M=e=>n.get(e<0?`FJ2767`:`FJ2765`),te=r(/^Tongue$/),N=n.get(`FJ3201`)||n.get(`FJ2772`);return{tooth:c,teeth:i,upperCenter:o,lowerCenter:s,condyle:f,coronoid:p,gonion:_,ramusPosterior:g,mandibularForamen:h,mentalForamen:v,facialNotch:y,maxillaBounds:x,temporalBounds:e=>S(e).bounds,zygomaticBounds:e=>C(e).bounds,infraorbitalForamen:w,greaterPalatineForamen:T,incisiveForamen:E,tuberosity:D,pterygopalatineFossa:O,foramenOvale:k,stylomastoidForamen:A,carotidBifurcation:j,submandibularBounds:e=>ee(e).bounds,sublingualBounds:e=>M(e).bounds,tongueBounds:te?.bounds,hyoidBounds:N?.bounds}}var Cl=([e,t])=>[(e[0]+t[0])/2,(e[1]+t[1])/2,(e[2]+t[2])/2],wl=[{key:`v3`,name:`Mandibular nerve (V3)`,group:`nerves`,radius:vl.trunk,note:`Third division of the trigeminal nerve, leaving the skull through the foramen ovale and dividing into the branches that supply the lower teeth, the tongue, and the muscles of mastication.`,path:(e,t)=>[Y(e.foramenOvale(t),0,.008,-.003),e.foramenOvale(t),bl(e.foramenOvale(t),e.mandibularForamen(t),.55)]},{key:`inferior-alveolar-nerve`,name:`Inferior alveolar nerve`,group:`nerves`,radius:vl.branch,note:`Runs from the mandibular foramen forward inside the mandibular canal, below the roots of the lower posterior teeth, and leaves through the mental foramen. The target of an inferior alveolar nerve block.`,path:(e,t)=>{let n=(t,n)=>Y(e.tooth(t).apex,0,-n,0),r=t<0;return[bl(e.foramenOvale(t),e.mandibularForamen(t),.55),e.mandibularForamen(t),n(r?47:37,.0035),n(r?46:36,.0035),n(r?45:35,.003),e.mentalForamen(t)]}},{key:`mental-nerve`,name:`Mental nerve`,group:`nerves`,radius:vl.twig,note:`Leaves the mental foramen and fans out to the skin of the chin and the mucosa of the lower lip.`,path:(e,t)=>{let n=e.mentalForamen(t);return[n,Y(n,t*.003,.002,.005),Y(n,t*.004,.006,.01)]}},{key:`incisive-nerve`,name:`Incisive nerve`,group:`nerves`,radius:vl.twig,note:`The continuation of the inferior alveolar nerve past the mental foramen, supplying the lower canine and incisors.`,path:(e,t)=>{let n=e.mentalForamen(t),r=e.tooth(t<0?43:33),i=e.tooth(t<0?41:31);return[n,Y(r.apex,0,-.0025,0),Y(i.apex,0,-.002,0)]}},{key:`lingual-nerve`,name:`Lingual nerve`,group:`nerves`,radius:vl.branch,note:`Passes forward medial to the inferior alveolar nerve and above the mylohyoid line, close to the lingual plate at the third molar, then spreads into the floor of the mouth and the front two thirds of the tongue.`,path:(e,t)=>{let n=e.mandibularForamen(t),r=e.tooth(t<0?47:37),i=e.tooth(t<0?46:36),a=e.tooth(t<0?43:33);return[bl(e.foramenOvale(t),n,.6),Y(n,-t*.004,.002,.004),Y(r.lingual(.002),0,-.004,-.002),Y(i.lingual(.003),0,-.006,0),Y(a.lingual(.004),0,-.006,0)]}},{key:`buccal-nerve`,name:`Buccal nerve`,group:`nerves`,radius:vl.twig,note:`Crosses in front of the ramus to reach the cheek and the buccal gingiva of the lower molars. Sensory only; it does not supply the buccinator.`,path:(e,t)=>{let n=e.coronoid(t),r=e.tooth(t<0?46:36);return[bl(e.foramenOvale(t),e.mandibularForamen(t),.45),Y(n,t*.002,-.008,.004),Y(r.buccal(.006),0,.004,.002)]}},{key:`mylohyoid-nerve`,name:`Nerve to mylohyoid`,group:`nerves`,radius:vl.twig,note:`Branches off the inferior alveolar nerve just before it enters the mandibular foramen and runs down the mylohyoid groove to the mylohyoid and the anterior belly of digastric.`,path:(e,t)=>{let n=e.mandibularForamen(t),r=e.facialNotch(t);return[Y(n,0,.003,.001),Y(n,-t*.002,-.008,.008),Y(r,-t*.006,.004,.014)]}},{key:`auriculotemporal-nerve`,name:`Auriculotemporal nerve`,group:`nerves`,radius:vl.twig,note:`Passes behind the neck of the mandible with the superficial temporal vessels and climbs in front of the ear. It also carries the secretomotor supply to the parotid gland.`,path:(e,t)=>{let n=e.condyle(t),[,r]=e.temporalBounds(t);return[bl(e.foramenOvale(t),n,.4),Y(n,t*.004,-.004,-.008),Y(n,t*.006,.01,-.006),[n[0]*1.04,r[1]-.006,n[2]-.004]]}},{key:`v2`,name:`Maxillary nerve (V2)`,group:`nerves`,radius:vl.trunk,note:`Second division of the trigeminal nerve, crossing the pterygopalatine fossa on its way to the infraorbital canal.`,path:(e,t)=>{let n=e.pterygopalatineFossa(t);return[Y(n,-t*.006,.006,-.012),n,Y(n,0,.004,.008)]}},{key:`infraorbital-nerve`,name:`Infraorbital nerve`,group:`nerves`,radius:vl.branch,note:`Continues from the maxillary nerve through the infraorbital canal in the floor of the orbit and emerges at the infraorbital foramen to supply the cheek, the side of the nose, and the upper lip.`,path:(e,t)=>{let n=e.pterygopalatineFossa(t),r=e.infraorbitalForamen(t);return[Y(n,0,.004,.008),bl(Y(n,0,.006,.01),r,.55),r,Y(r,0,-.003,.006)]}},{key:`posterior-superior-alveolar-nerve`,name:`Posterior superior alveolar nerve`,group:`nerves`,radius:vl.twig,note:`Leaves the maxillary nerve in the pterygopalatine fossa and runs down over the maxillary tuberosity to the upper molars and the adjacent sinus lining.`,path:(e,t)=>{let n=e.pterygopalatineFossa(t),r=e.tooth(t<0?17:27),i=e.tooth(t<0?16:26);return[n,Y(e.tuberosity(t),0,.002,.001),Y(r.apex,0,.003,0),Y(i.apex,0,.003,0)]}},{key:`middle-superior-alveolar-nerve`,name:`Middle superior alveolar nerve`,group:`nerves`,radius:vl.twig,note:`An inconstant branch of the infraorbital nerve within the sinus wall, supplying the upper premolars and often the mesiobuccal root of the first molar.`,path:(e,t)=>{let n=e.infraorbitalForamen(t),r=e.tooth(t<0?15:25),i=e.tooth(t<0?14:24);return[Y(n,0,-.004,-.006),Y(r.apex,0,.006,-.002),Y(i.apex,0,.003,0)]}},{key:`anterior-superior-alveolar-nerve`,name:`Anterior superior alveolar nerve`,group:`nerves`,radius:vl.twig,note:`Descends in the front wall of the maxillary sinus from the infraorbital nerve to the upper canine and incisors.`,path:(e,t)=>{let n=e.infraorbitalForamen(t),r=e.tooth(t<0?13:23),i=e.tooth(t<0?11:21);return[Y(n,0,-.003,-.002),Y(r.apex,0,.004,.001),Y(i.apex,0,.003,0)]}},{key:`greater-palatine-nerve`,name:`Greater palatine nerve`,group:`nerves`,radius:vl.twig,note:`Descends through the greater palatine canal and runs forward on the hard palate, supplying the palatal mucosa and gingiva back to the canine.`,path:(e,t)=>{let n=e.greaterPalatineForamen(t),r=e.tooth(t<0?14:24),i=e.tooth(t<0?13:23);return[Y(n,0,.008,-.004),n,Y(r.lingual(.005),0,.002,0),Y(i.lingual(.005),0,.002,0)]}},{key:`lesser-palatine-nerve`,name:`Lesser palatine nerve`,group:`nerves`,radius:vl.twig,note:`Passes backward from the same canal to the soft palate and the tonsillar region.`,path:(e,t)=>{let n=e.greaterPalatineForamen(t);return[Y(n,0,.006,-.003),n,Y(n,0,-.001,-.008)]}},{key:`nasopalatine-nerve`,name:`Nasopalatine nerve`,group:`nerves`,radius:vl.twig,bilateral:!1,note:`Crosses the nasal septum and reaches the palate through the incisive foramen, supplying the palatal mucosa behind the upper incisors.`,path:e=>{let t=e.incisiveForamen();return[Y(t,0,.014,-.012),Y(t,0,.006,-.004),t,Y(t,0,.001,.004)]}},{key:`facial-nerve`,name:`Facial nerve (VII) trunk`,group:`nerves`,radius:vl.trunk,note:`Leaves the skull at the stylomastoid foramen and enters the parotid gland, where it divides into the branches that move the face. It is motor to facial expression, not sensory to the teeth.`,path:(e,t)=>{let n=e.stylomastoidForamen(t);return[Y(n,0,.008,-.004),n,Y(n,t*.004,-.002,.008)]}},...[[`temporal`,`Temporal branch of facial nerve`,.026,.012,`to the frontalis and the upper orbicularis oculi`],[`zygomatic`,`Zygomatic branch of facial nerve`,.012,.03,`to the orbicularis oculi`],[`buccal`,`Buccal branch of facial nerve`,-.002,.042,`to the buccinator and the muscles of the upper lip`],[`marginal`,`Marginal mandibular branch of facial nerve`,-.017,.038,`to the muscles of the lower lip; it runs near the lower border of the mandible and is at risk in submandibular surgery`],[`cervical`,`Cervical branch of facial nerve`,-.03,.016,`to the platysma`]].map(([e,t,n,r,i])=>({key:`facial-${e}`,name:t,group:`nerves`,radius:vl.twig,note:`One of the five terminal branches of the facial nerve, running forward from the parotid ${i}.`,path:(e,t)=>{let i=Y(e.stylomastoidForamen(t),t*.004,-.002,.008);return[i,Y(i,-t*.002,n*.45,r*.4),Y(i,-t*.008,n,r)]}})),{key:`external-carotid-artery`,name:`External carotid artery`,group:`arteries`,radius:vl.majorArtery,note:`Arises at the carotid bifurcation and climbs behind the ramus, supplying nearly everything in the face and jaws through the branches below. Absent from the source dataset, which contains only the common and internal carotid arteries.`,path:(e,t)=>{let n=e.carotidBifurcation(t),r=e.gonion(t),i=e.condyle(t);return[n,[n[0]*1.25,(n[1]+r[1])/2,n[2]+.004],[r[0]*.86,r[1]+.004,r[2]-.01],[i[0]*.94,i[1]-.018,i[2]-.012]]}},{key:`lingual-artery`,name:`Lingual artery`,group:`arteries`,radius:vl.artery,note:`The second branch of the external carotid, passing forward deep to the hyoglossus into the tongue and the floor of the mouth.`,path:(e,t)=>{let n=e.carotidBifurcation(t),r=e.hyoidBounds?Cl(e.hyoidBounds):[0,1.51,.012],i=e.tongueBounds?Cl(e.tongueBounds):[0,1.527,.04];return[[n[0]*1.2,n[1]+.01,n[2]+.004],[r[0]+t*.012,r[1]+.006,r[2]+.008],[i[0]+t*.007,i[1]-.002,i[2]],[i[0]+t*.004,i[1]+.002,i[2]+.02]]}},{key:`facial-artery`,name:`Facial artery`,group:`arteries`,radius:vl.artery,note:`Crosses the lower border of the mandible at the antegonial notch, where its pulse is palpable, then runs a tortuous course up the face to the corner of the eye.`,path:(e,t)=>{let n=e.carotidBifurcation(t),r=e.facialNotch(t),i=Cl(e.submandibularBounds(t)),a=e.tooth(t<0?16:26),o=e.tooth(t<0?13:23);return[[n[0]*1.22,n[1]+.006,n[2]+.002],[i[0]*1.1,i[1]+.002,i[2]-.004],Y(r,t*.002,.001,.001),Y(a.buccal(.01),0,.006,.004),Y(o.buccal(.008),0,.012,.002)]}},{key:`maxillary-artery`,name:`Maxillary artery`,group:`arteries`,radius:vl.artery,note:`The larger terminal branch of the external carotid. It passes behind the neck of the mandible into the infratemporal fossa and ends in the pterygopalatine fossa.`,path:(e,t)=>{let n=e.condyle(t),r=e.pterygopalatineFossa(t);return[[n[0]*.94,n[1]-.018,n[2]-.012],[n[0]*.86,n[1]-.014,n[2]+.002],[r[0]*1.25,r[1]+.004,r[2]-.004],r]}},{key:`inferior-alveolar-artery`,name:`Inferior alveolar artery`,group:`arteries`,radius:vl.smallArtery,note:`Descends from the maxillary artery and enters the mandibular canal with the inferior alveolar nerve, supplying the lower teeth and the surrounding bone.`,path:(e,t)=>{let n=(t,n)=>Y(e.tooth(t).apex,0,-n,0),r=t<0,i=e.mandibularForamen(t);return[[i[0]-t*.004,i[1]+.012,i[2]-.004],Y(i,0,.0012,8e-4),Y(n(r?47:37,.0028),0,0,0),Y(n(r?46:36,.0028),0,0,0),Y(e.mentalForamen(t),0,9e-4,-.001)]}},{key:`superficial-temporal-artery`,name:`Superficial temporal artery`,group:`arteries`,radius:vl.artery,note:`The smaller terminal branch of the external carotid, running up in front of the ear over the root of the zygomatic arch.`,path:(e,t)=>{let n=e.condyle(t),[,r]=e.temporalBounds(t);return[[n[0]*.94,n[1]-.018,n[2]-.012],[n[0]*1.08,n[1]-.002,n[2]-.008],[n[0]*1.1,r[1]-.012,n[2]-.002],[n[0]*1,r[1]+.006,n[2]+.006]]}},{key:`posterior-superior-alveolar-artery`,name:`Posterior superior alveolar artery`,group:`arteries`,radius:vl.smallArtery,note:`Leaves the maxillary artery near the tuberosity and supplies the upper molars, their sinus lining, and the buccal gingiva.`,path:(e,t)=>{let n=e.pterygopalatineFossa(t),r=e.tooth(t<0?17:27),i=e.tooth(t<0?16:26);return[Y(n,t*.004,.001,.002),Y(e.tuberosity(t),t*.002,0,.002),Y(r.buccal(.002),0,.006,0),Y(i.buccal(.002),0,.006,0)]}},{key:`greater-palatine-artery`,name:`Greater palatine artery`,group:`arteries`,radius:vl.smallArtery,note:`Emerges from the greater palatine foramen with the nerve and runs forward in the palate. It is the vessel at risk when a free gingival graft is harvested from the palate.`,path:(e,t)=>{let n=e.greaterPalatineForamen(t),r=e.tooth(t<0?14:24),i=e.incisiveForamen();return[Y(n,0,.008,-.003),Y(n,t*.001,0,.001),Y(r.lingual(.004),0,.0015,0),Y(i,t*.003,.001,-.002)]}},{key:`facial-vein`,name:`Facial vein`,group:`veins`,radius:vl.vein,note:`Runs down the face behind the facial artery and drains toward the internal jugular. Its connections with the pterygoid plexus and the cavernous sinus are the reason facial infections are treated seriously.`,path:(e,t)=>{let n=e.tooth(t<0?13:23),r=e.tooth(t<0?16:26),i=e.facialNotch(t),a=e.carotidBifurcation(t);return[Y(n.buccal(.011),0,.014,.001),Y(r.buccal(.013),0,.008,.002),Y(i,t*.005,.001,0),[a[0]*1.3,a[1]+.012,a[2]+.002]]}},{key:`retromandibular-vein`,name:`Retromandibular vein`,group:`veins`,radius:vl.vein,note:`Formed behind the neck of the mandible inside the parotid gland, superficial to the external carotid artery and deep to the facial nerve.`,path:(e,t)=>{let n=e.condyle(t),r=e.gonion(t);return[[n[0]*1.06,n[1]-.004,n[2]-.01],[n[0]*1.08,n[1]-.024,n[2]-.008],[r[0]*1.02,r[1]+.002,r[2]-.012]]}},{key:`external-jugular-vein`,name:`External jugular vein`,group:`veins`,radius:vl.vein,note:`Begins near the angle of the mandible and crosses the sternocleidomastoid on its way down the neck.`,path:(e,t)=>{let n=e.gonion(t),r=e.carotidBifurcation(t);return[[n[0]*1.02,n[1]+.002,n[2]-.012],[n[0]*1.12,n[1]-.02,n[2]-.012],[r[0]*1.9,r[1]-.004,r[2]-.006]]}},{key:`pterygoid-plexus`,name:`Pterygoid venous plexus`,group:`veins`,note:`A network of veins around the lateral pterygoid in the infratemporal fossa. Shown here as a single body: the plexus is a mesh of small channels, not one vessel. A posterior superior alveolar injection placed too deep can enter it.`,volume:(e,t)=>{let n=e.pterygopalatineFossa(t),r=e.condyle(t);return{center:[(n[0]*1.5+r[0])/2.5,n[1]+.002,(n[2]+r[2])/2],radii:[.007,.008,.009]}}},{key:`parotid-gland`,name:`Parotid gland`,group:`glands`,note:`The largest salivary gland, filling the space between the ramus of the mandible, the mastoid, and the sternocleidomastoid. It is purely serous, and the facial nerve runs through it. Absent from the source dataset.`,volume:(e,t)=>{let n=e.condyle(t),r=e.gonion(t);return{center:[n[0]*1.24,(n[1]+r[1])/2-.002,n[2]-.01],radii:[.01,.019,.014]}}},{key:`parotid-duct`,name:`Parotid duct`,group:`glands`,radius:vl.duct,note:`Stensen's duct. It crosses the masseter, turns medially through the buccinator, and opens on a papilla in the cheek opposite the upper second molar.`,path:(e,t)=>{let n=e.condyle(t),r=e.gonion(t),i=e.tooth(t<0?16:26),a=e.tooth(t<0?17:27),o=[n[0]*1.24,(n[1]+r[1])/2-.002,n[2]-.01],s=Y(a.buccal(.004),0,.004,0);return[o,[o[0],o[1]+.008,o[2]+.014],Y(i.buccal(.014),0,.01,.002),s]}},{key:`submandibular-duct`,name:`Submandibular duct`,group:`glands`,radius:vl.duct,note:`Wharton's duct. It runs forward in the floor of the mouth, crossed by the lingual nerve, and opens at the sublingual caruncle beside the lingual frenum. Its upward course is why most salivary stones form here.`,path:(e,t)=>{let n=Cl(e.submandibularBounds(t)),r=Cl(e.sublingualBounds(t)),i=e.tooth(t<0?41:31);return[n,[n[0]*.9,n[1]+.004,n[2]+.008],[r[0]*.85,r[1]+.001,r[2]+.004],Y(i.lingual(.004),0,-.002,0)]}},{key:`maxillary-sinus`,name:`Maxillary sinus`,group:`airway`,note:`The largest paranasal sinus, occupying the body of the maxilla above the upper posterior teeth. Root apices often lie against or within its floor, which is why an upper molar extraction can open it. Shown as a schematic cavity; the source dataset has no sinus mesh.`,volume:(e,t)=>{let[n,r]=e.maxillaBounds(t),i=e.tooth(t<0?16:26),a=e.tooth(t<0?14:24);return{center:[(i.apex[0]+a.apex[0])/2,(i.apex[1]+r[1])/2+.002,(i.apex[2]+a.apex[2])/2],radii:[.0085,(r[1]-i.apex[1])/2+.002,Math.max(.01,(r[2]-n[2])/4)]}}},{key:`articular-disc`,name:`Articular disc of the temporomandibular joint`,group:`soft`,note:`The fibrocartilage disc between the mandibular condyle and the glenoid fossa, dividing the joint into an upper translating compartment and a lower rotating one. Absent from the source dataset, which models only the bones of the joint.`,volume:(e,t)=>{let n=e.condyle(t);return{center:[n[0],n[1]+.0022,n[2]+.001],radii:[.0075,.0016,.006]}}}],Tl=[{id:`condyle`,vertex:!0,name:`Condylar head`,bone:`FJ3289`,method:`Highest vertex of the mandible on this side.`,at:(e,t)=>e.condyle(t)},{id:`coronoid`,vertex:!0,name:`Coronoid process`,bone:`FJ3289`,method:`Highest vertex on this side that lies at least 10 mm anterior to the condylar head.`,at:(e,t)=>e.coronoid(t)},{id:`mandibular-foramen`,vertex:!1,name:`Mandibular foramen`,bone:`FJ3289`,method:`Most medial vertex of the ramus within 5 mm of the occlusal height of the lower second molar, stepped 1.5 mm medially to the mouth of the canal.`,at:(e,t)=>e.mandibularForamen(t)},{id:`mental-foramen`,vertex:!1,name:`Mental foramen`,bone:`FJ3289`,method:`Buccal surface of the body, taking the outermost vertex between the first and second premolar root apices and the height 2.2 mm below the shallower of those apices. The height comes from the teeth, so the point can stand a few millimeters off the curve of the plate.`,at:(e,t)=>e.mentalForamen(t)},{id:`gonion`,vertex:!0,name:`Gonial angle`,bone:`FJ3289`,method:`Lowest vertex of the mandible on this side behind the level of the molars.`,at:(e,t)=>e.gonion(t)},{id:`ramus-posterior`,vertex:!0,name:`Posterior border of the ramus`,bone:`FJ3289`,method:`Most posterior vertex of the mandible on this side.`,at:(e,t)=>e.ramusPosterior(t)},{id:`antegonial-notch`,vertex:!0,name:`Antegonial notch`,bone:`FJ3289`,method:`Lowest vertex of the lower border within 6 mm of the first molar root apex, where the facial artery crosses.`,at:(e,t)=>e.facialNotch(t)}];function El(e,t){let n=Sl(e,t),r=[];for(let e of Tl)for(let t of[gl,_l]){let i=e.at(n,t);if(!i)continue;let a=t===gl?`Right`:`Left`;r.push({id:`${e.id}-${t===gl?`r`:`l`}`,name:`${a} ${e.name[0].toLowerCase()}${e.name.slice(1)}`,bone:e.bone,vertex:e.vertex,method:e.method,position:[...i]})}return r}function Dl(e,t){let n=Sl(e,t),r=[];for(let e of wl){let t=e.bilateral===!1?[_l]:[gl,_l];for(let i of t){let t=e.bilateral!==!1,a=t?`${t?i===gl?`Right `:`Left `:``}${e.name[0].toLowerCase()}${e.name.slice(1)}`:e.name,o=e.volume?kl(e.volume(n,i)):Ol(e.path(n,i),e.radius);o.computeBoundingBox();let s=o.boundingBox;r.push({id:`SCH-${e.key}${t?i===gl?`-r`:`-l`:``}`,name:a,group:e.group,schematic:!0,note:e.note,bounds:[[s.min.x,s.min.y,s.min.z],[s.max.x,s.max.y,s.max.z]],geometry:o})}}return r}function Ol(e,t){if(!e||e.length<2)throw Error(`A schematic path needs at least two waypoints`);for(let t of e)if(!t.every(Number.isFinite))throw Error(`A schematic waypoint resolved to a non-finite value`);let n=new $o(e.map(yl),!1,`catmullrom`,.4);return new sc(n,Math.min(96,Math.max(24,Math.round(n.getLength()/.0015))),t,10,!1)}function kl({center:e,radii:t}){if(![...e,...t].every(Number.isFinite))throw Error(`A schematic volume resolved to a non-finite value`);let n=new oc(1,24,16);return n.scale(t[0],t[1],t[2]),n.translate(e[0],e[1],e[2]),n}var Al={bone:{name:`Alveolar bone`,color:`#d9cfba`},tooth:{name:`Teeth`,color:`#f2e7cf`},pdl:{name:`Periodontal ligament`,color:`#c05f7a`},pulp:{name:`Pulp cavity`,color:`#b8455c`},canal:{name:`Inferior alveolar canal`,color:`#e0b64a`},sinus:{name:`Maxillary sinus floor`,color:`#7fa8c9`},appliance:{name:`Space maintainer`,color:`#8d97a6`}},jl={jaw:{id:`jaw`,license:`CC BY 4.0`,name:`Lower jaw`,source:`diaz`,caption:`Synthetic lower jaw · Diaz and colleagues 2024`,note:`A whole lower arch: cortical and cancellous bone, fourteen teeth, and a ligament shell around every root. Fade the bone to follow a root into its socket.`,limits:`A synthetic model of one jaw, not a patient and not a scan. The ligament is an even 0.25 mm shell extruded around each root, so its width is a modeling choice and cannot be read as a measurement. There is no pulp, no cementum, no gingiva and no nerve in this dataset.`},patient:{id:`patient`,license:`CC BY-NC-SA 4.0`,name:`Patient jaw`,source:`openfulljaw`,caption:`Upper and lower jaw of one patient · Gholamalizadeh and colleagues 2022`,note:`Both jaws of one adult, segmented from a cone beam CT: the bones, thirty one teeth and a ligament around each of them, in the frame they were scanned in. Fade the bone to follow a root into its socket.`,limits:`One patient, not a norm. The teeth are worn and tipped as that person's teeth are, and the upper left first molar is absent because that person is missing it. Bone, teeth and ligament only: no pulp, no canal, no enamel and dentin division, no cementum, no gingiva and no nerve. Redistributed under CC BY-NC-SA 4.0, which is not the license the rest of this atlas carries.`},scan:{id:`scan`,license:`CC BY-SA 4.0`,name:`Patient scan`,source:`toothfairy`,caption:`One patient's cone beam CT · ToothFairy3 case F_026`,note:`One adult's whole mouth as a scan segmented voxel by voxel: thirty two teeth, the pulp inside each of them, both inferior alveolar canals and the bone. Fade the bone to watch the canal pass under the molar roots.`,limits:`One patient rather than a norm, and a scan rather than a model, so nothing here is finer than the 0.3 mm the voxels were sampled at. The pulp stops 0.6 to 4.5 mm short of each apex because a canal narrower than that cannot be recovered from the scan. The maxillary sinus and the upper jawbone are cut off by the scan's field of view, so they are a sinus floor and an alveolar process rather than whole structures. No periodontal ligament, no enamel and dentin division, no cementum, no gingiva, and no nerve inside the canal. Redistributed under CC BY-SA 4.0, which is not the license the rest of this atlas carries.`},molar:{id:`molar`,license:`CC BY 4.0`,name:`Immature molar`,source:`fang`,caption:`Immature first molar · Kang 2024`,note:`A mandibular first permanent molar from a seven year old, with the pulp cavity inside it and the band and loop space maintainer that was built on it. Fade the tooth to follow the cavity into the roots.`,limits:`An immature tooth in mixed dentition, not an adult standard form, and it does not divide into enamel and dentin. The pulp cavity is the cavity that was modeled, not pulp tissue: it has no apical foramen, no lateral canals, no vessels and no nerve, and no canal length or preparation can be measured from it. The source gives its ligament thickness as 0.15 mm in its methods and 0.2 mm in its discussion.`}},Ml=(e,t)=>t[e.buffer||`dental`];function Nl(e,t){let n=Ml(e,t),r=new Mn;return r.setAttribute(`position`,new xn(new Float32Array(n,e.positions,e.vertexCount*3),3)),r.setAttribute(`normal`,new xn(new Float32Array(n,e.normals,e.vertexCount*3),3)),r.setIndex(new xn(new Uint32Array(n,e.indices,e.indexCount),1)),r}var Pl=e=>{let t=[1/0,1/0,1/0],n=[-1/0,-1/0,-1/0];for(let r of e)for(let e=0;e<3;e++)t[e]=Math.min(t[e],r.bounds[0][e]),n[e]=Math.max(n[e],r.bounds[1][e]);return[t,n]};function Fl(e,t,n){let r=jl[n];if(!r)throw RangeError(`No dental model view ${n}`);let i=e.parts.filter(e=>e.source===r.source);if(!i.length)throw Error(`No parts for ${n}`);let[a,o]=Pl(i),s=a.map((e,t)=>(e+o[t])/2),c=new go;c.userData.view=r;for(let e of i){let n=Al[e.group],r=new Xn(Nl(e,t),new cc({color:n.color,roughness:.62,metalness:e.group===`appliance`?.45:0,side:2}));r.userData.modelPart=e,c.add(r)}c.scale.setScalar(.001),c.rotation.x=-Math.PI/2,c.position.set(0,0,0);for(let e of c.children)e.position.set(-s[0],-s[1],-s[2]);return c.userData.radius=.001*Math.hypot(...o.map((e,t)=>e-a[t]))*.5,c}function Il(e,t){let n=jl[t],r=[];for(let t of Object.keys(Al))e.parts.some(e=>e.source===n.source&&e.group===t)&&r.push(t);return r}function Ll(e,t){let n=jl[t];return[...new Set(e.parts.filter(e=>e.source===n.source).map(e=>e.buffer||`dental`))]}var Rl={tooth:{name:`Tooth`,color:`#f2e7cf`},pulp:{name:`Pulp & canals`,color:`#b8455c`},pdl:{name:`Ligament`,color:`#c05f7a`},bone:{name:`Bone`,color:`#d9cfba`},canal:{name:`Nerve canal`,color:`#e0b64a`},sinus:{name:`Sinus floor`,color:`#7fa8c9`}},zl={a:`Longitudinal A`,b:`Longitudinal B`,crossing:`Crossing`,short:{a:`Long. A`,b:`Long. B`,crossing:`Cross`},note:`Longitudinal A and B are the two vertical planes of the model's own frame and Crossing is the horizontal one. Neither of them is a fixed buccolingual or mesiodistal direction: this dataset does not record which of its axes is which.`},Bl={a:`Buccolingual`,b:`Mesiodistal`,crossing:`Horizontal`,short:{a:`Bucco.`,b:`Mesio.`,crossing:`Horiz.`},note:`The tooth stands on its own long axis, which this dataset publishes along with its labial and distal directions. Buccolingual and mesiodistal are the two vertical sections and horizontal is the cross section. A tooth on its own is shown crown up whichever jaw it came from.`},Vl={...Bl,note:`The tooth stands on its own long axis. This dataset does not publish its axes, so they are measured from the tooth's own shape and the curve of its arch: checked against a dataset that does publish them, the same method lands within about 9 degrees. Treat buccolingual and mesiodistal as close, not exact. A tooth on its own is shown crown up whichever jaw it came from.`},Hl=[{id:`toothfairy`,name:`Scan`,detail:`32 teeth with the pulp inside each`},{id:`openfulljaw`,name:`Model`,detail:`31 teeth with a ligament around each`}];function Ul(e,t,n=`toothfairy`){if(!e)return null;let r=t=>e.parts.find(e=>e.id===t);if(n===`toothfairy`){let e=r(`tf-tooth-${t}`),n=r(`tf-pulp-${t}`);if(e&&n){let r=t<30?`upper`:`lower`;return{source:`toothfairy`,mirrored:!1,axes:e.axes,cuts:Vl,caption:`FDI ${t} \u00b7 ${e.name.toLowerCase()} \u00b7 one patient's scan \u00b7 ToothFairy3 F_026`,note:`This ${r} tooth and the pulp inside it, segmented from one adult's cone beam CT. Fade the tooth to follow the chamber down into the roots.`,limits:`One patient rather than a standard form, and a scan rather than a model: nothing here is finer than the 0.3 mm the voxels were sampled at. The pulp reaches 78 to 97 percent of the way down the root and stops 0.6 to 4.5 mm short of the apex, because a canal narrower than the sampling cannot be recovered, and a molar's pulp can arrive in more than one piece for the same reason. So this shows a chamber and the coronal and middle canal; it is not an apical anatomy or a working length. There is no ligament in this dataset, no enamel and dentin division, no cementum and no gingiva. Redistributed under CC BY-SA 4.0, which is not the license the rest of this atlas carries.`,parts:[{part:e,tissue:`tooth`},{part:n,tissue:`pulp`}]}}}if(n===`fang`&&(t===46||t===36)){let e=[{part:r(`fang-tooth`),tissue:`tooth`},{part:r(`fang-pulp`),tissue:`pulp`},{part:r(`fang-pdl`),tissue:`pdl`}].filter(e=>e.part);return e.length<3?null:{source:`fang`,mirrored:t===36,cuts:zl,caption:`FDI ${t} · immature first molar · Kang 2024`,note:`The outer surface, the pulp cavity and the ligament of a mandibular first permanent molar, modeled from the cone beam CT of a seven year old. The roots are still forming and the apices are open. It is the only immature tooth in this atlas and is offered as a model in its own right rather than as a stand in for an adult tooth.`,limits:`An immature tooth in mixed dentition, not an adult standard form, and its outer surface is not divided into enamel and dentin. The pulp cavity is the cavity that was modeled, not pulp tissue: no apical foramen, no lateral canals, no vessels and no nerve, and no canal length or preparation amount can be measured from it. The ligament is an even shell; the source gives 0.15 mm in its methods and 0.2 mm in its discussion.`,parts:e}}if(n!==`openfulljaw`)return null;let i=r(`jaw-tooth-${t}`),a=r(`jaw-pdl-${t}`);if(!i||!a)return null;let o=t<30?`upper`:`lower`;return{source:`openfulljaw`,mirrored:!1,axes:i.axes,cuts:Bl,caption:`FDI ${t} · ${i.name.toLowerCase()} · one patient's model · Gholamalizadeh and colleagues 2022`,note:`This ${o} tooth and the ligament around its root, segmented from one adult's cone beam CT. It is that person's tooth, worn and shaped as theirs is, standing on the long axis the dataset publishes for it.`,limits:`One patient rather than a standard form. This dataset carries no pulp, so this tooth has no canal to show: the lower first molars do, and they come from a different study and a different person. There is no enamel and dentin division, no cementum, no gingiva and no nerve. The ligament was generated as the gap between this root and its socket, so its width follows the socket but it is still a generated surface, not segmented ligament tissue. Redistributed under CC BY-NC-SA 4.0, which is not the license the rest of this atlas carries.`,parts:[{part:i,tissue:`tooth`},{part:a,tissue:`pdl`}]}}function Wl(e,t,n){let r=Ul(e,t,n);return r?[...new Set(r.parts.map(({part:e})=>e.buffer||`dental`))]:[]}function Gl(e,t,n,r){let i=Ul(e,n,r);if(!i)return null;for(let{part:e}of i.parts)if(!Ml(e,t))return null;let a=i.parts.find(e=>e.tissue===`tooth`).part,o=a.bounds[0].map((e,t)=>(e+a.bounds[1][t])/2),s=new go,c=[];for(let{part:e,tissue:n}of i.parts){let r=Rl[n],i=new Xn(Nl(e,t),new cc({color:r.color,roughness:.58,metalness:0,side:2}));i.position.set(-o[0],-o[1],-o[2]),i.userData.tissue=n,i.userData.modelPart=e,i.renderOrder=n===`pulp`?0:n===`pdl`?1:2,s.add(i),c.includes(n)||c.push(n)}if(s.scale.set(i.mirrored?-.001:.001,.001,.001),i.axes){let e=new Tt().makeBasis(new K().fromArray(i.axes.side),new K().fromArray(i.axes.up),new K().fromArray(i.axes.out));s.quaternion.setFromRotationMatrix(e.transpose())}else s.rotation.x=-Math.PI/2;return s.userData.published=i,s.userData.tissues=c.map(e=>({id:e,...Rl[e]})),s.userData.radius=.001*Math.hypot(...a.bounds[1].map((e,t)=>e-a.bounds[0][t]))*.5,s}var Kl={toothfairy:{source:`toothfairy`,license:`CC BY-SA 4.0`,tissues:[`tooth`,`pulp`,`bone`,`canal`,`sinus`],caption:`Whole mouth · one patient's scan · ToothFairy3 F_026`,note:`Thirty two teeth with the pulp inside each of them, both inferior alveolar canals, and the bone they all sit in, from one adult's cone beam CT. Select a tooth to open it, or fade the bone to watch a canal pass under the molar roots.`,limits:`One patient rather than a standard form, and a scan rather than a model, so nothing is finer than the 0.3 mm the voxels were sampled at and no surface is as clean as a modeled one. Each pulp stops 0.6 to 4.5 mm short of its apex, because a canal narrower than that sampling cannot be recovered. The maxillary sinus and the upper jawbone are cut off by the scan's own field of view, so they are a sinus floor and an alveolar process and are labeled that way. There is no periodontal ligament in this dataset. Redistributed under CC BY-SA 4.0, which is not the license the rest of this atlas carries.`},openfulljaw:{source:`openfulljaw`,license:`CC BY-NC-SA 4.0`,tissues:[`tooth`,`pdl`,`bone`],caption:`Upper and lower arch · one patient's model · Gholamalizadeh and colleagues 2022`,note:`Thirty one teeth in both arches with a ligament around every root, in the two bones they sit in, all in the frame one adult's cone beam CT was segmented in. Select a tooth to inspect it, or fade the bone to follow a root into its socket.`,limits:`One patient rather than a standard form: these teeth are worn, tipped and spaced as that person's are, and the upper left first molar is absent because that person is missing it. Bone, teeth and ligament only, with no pulp, no canal, no enamel and dentin division, no cementum, no gingiva and no nerve. Redistributed under CC BY-NC-SA 4.0, which is not the license the rest of this atlas carries.`}};function ql(e,t=`toothfairy`){let n=Kl[t];return!e||!n?[]:[...new Set(e.parts.filter(e=>e.source===n.source).map(e=>e.buffer||`dental`))]}function Jl(e,t,n=`toothfairy`){let r=Kl[n];if(!e||!r)return null;let i=e.parts.filter(e=>e.source===r.source),a=i.filter(e=>e.group===`tooth`);if(!a.length)return null;for(let e of i)if(!Ml(e,t))return null;let[o,s]=Pl(a),c=o.map((e,t)=>(e+s[t])/2),l=new go;for(let e of i){let n=Rl[e.group]||Al[e.group],r=new Xn(Nl(e,t),new cc({color:n.color,roughness:.58,metalness:0,side:2}));r.position.set(-c[0],-c[1],-c[2]),r.userData.tissue=e.group,r.userData.modelPart=e,e.fdi&&(r.userData.fdi=e.fdi),l.add(r)}return l.scale.setScalar(.001),l.rotation.x=-Math.PI/2,l.userData.publishedArch={id:n,caption:r.caption,note:r.note,limits:r.limits,license:r.license,toothCount:a.length},l.userData.tissues=r.tissues.filter(e=>i.some(t=>t.group===e)).map(e=>({id:e,...Rl[e]})),l}var Yl=[[`Permanent tooth eruption (ADA)`,`https://www.mouthhealthy.org/-/media/project/ada-organization/ada/mouthhealthy/files/activity-sheets/adapermanentteethdev_eng.pdf`],[`Root morphology`,`https://www.ncbi.nlm.nih.gov/books/NBK589696/`],[`Permanent dentition & variation`,`https://www.ncbi.nlm.nih.gov/books/NBK570590/`],[`Anterior pulp-space anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK618377/`],[`Tooth tissues & periodontium`,`https://www.ncbi.nlm.nih.gov/books/NBK279619/`],[`Posterior crown morphology`,`https://ecampusontario.pressbooks.pub/oralfacialonline/chapter/tooth-morphology-part-a/`],[`Anterior crown morphology`,`https://www.dentalcare.com/en-us/ce-courses/ce500/types-of-teeth-and-their-functions`],[`Primary dentition anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK573074/`],[`Primary tooth eruption and shedding (ADA)`,`https://www.ada.org/-/media/project/ada-organization/ada/mouthhealthy/files/activity-sheets/adaprimarytoothdev_eng.pdf`]],Xl={upper:[[`Central incisor`,`7–8`,`Usually one`,`A broad incisal edge cuts food. Identify the labial surface, palatal fossa, marginal ridges, and cervical cingulum.`],[`Lateral incisor`,`8–9`,`Usually one`,`Smaller than the central incisor, with an incisal edge and palatal cingulum. Compare its more rounded crown outline.`],[`Canine`,`11–12`,`Usually one; long root`,`A single pointed cusp replaces the incisal edge. Identify cusp slopes, a labial ridge, and the palatal cingulum.`],[`First premolar`,`10–11`,`Often two; one-root variants`,`Buccal and palatal cusps flank a central groove. A mesial marginal groove is a useful landmark.`],[`Second premolar`,`10–12`,`Usually one`,`Two cusps are more similar in height; supplemental grooves can diversify the occlusal surface.`],[`First molar`,`6–7`,`Usually three`,`Four major cusps surround the occlusal table. An oblique ridge links mesiopalatal and distobuccal regions; a Carabelli feature may occur.`],[`Second molar`,`12–13`,`Usually three; fusion possible`,`The distopalatal cusp may be reduced. Compare its occlusal outline and closer root arrangement with the first molar.`],[`Third molar`,`17–21`,`Highly variable`,`Crown and root form vary considerably. This tooth has no mesh in the reference.`]],lower:[[`Central incisor`,`6–7`,`Usually one`,`A small, relatively symmetric anterior crown has an incisal edge and subtle lingual anatomy. Compare the paired midline teeth.`],[`Lateral incisor`,`7–8`,`Usually one`,`Compare its incisal edge and lingual surface with the central incisor. Both share a single-rooted external form.`],[`Canine`,`9–10`,`Usually one; bifurcation possible`,`A pointed cusp and long root distinguish the canine from adjacent incisors. Compare the lingual contours with the maxillary canine.`],[`First premolar`,`10–12`,`Usually one`,`A large buccal cusp contrasts with a small lingual cusp. Identify the mesiolingual groove.`],[`Second premolar`,`11–12`,`Usually one`,`Two- and three-cusp forms occur. Groove patterns can resemble H, U, or Y.`],[`First molar`,`6–7`,`Usually two: mesial and distal`,`Typically five cusps: mesiobuccal, distobuccal, distal, mesiolingual, and distolingual. Compare the mesial and distal roots.`],[`Second molar`,`11–13`,`Usually two: mesial and distal`,`Typically four cusps with intersecting grooves. Compare the crown symmetry and root divergence with the first molar.`],[`Third molar`,`17–21`,`Variable; often two`,`Study its expected position distal to the second molar. No mesh is provided.`]]},Zl=[`Central incisor`,`Lateral incisor`,`Canine`,`First molar`,`Second molar`],Ql={upper:[[`8–12`,`6–7`],[`9–13`,`7–8`],[`16–22`,`10–12`],[`13–19`,`9–11`],[`25–33`,`10–12`]],lower:[[`6–10`,`6–7`],[`10–16`,`7–8`],[`17–23`,`9–12`],[`14–18`,`9–11`],[`23–31`,`10–12`]]};function $l(e){let t=Math.floor(e/10),n=e%10;if(!Number.isInteger(e)||t<1||t>8||n<1||n>(t>4?5:8))return null;if(t>4){let r=t<7,i=t===5||t===8,a=Zl[n-1],[o,s]=Ql[r?`upper`:`lower`][n-1],c=t===5?5-n:t===6?4+n:t===7?15-n:14+n;return{fdi:e,quadrant:t,position:n,primary:!0,upper:r,right:i,name:a,eruption:o,unit:`months`,shed:s,universal:String.fromCharCode(65+c),roots:n<4?`Usually one`:r?`Usually three`:`Usually two`,morphology:n<4?`A smaller anterior crown with a proportionally larger pulp space than its permanent counterpart.`:`Primary molars have bulbous crowns, relatively thin hard tissues, and divergent roots. Their successors are premolars, not permanent molars.`,fullName:`Primary ${r?`maxillary`:`mandibular`} ${i?`right`:`left`} ${a.toLowerCase()}`}}let r=t<3,i=t===1||t===4,[a,o,s,c]=Xl[r?`upper`:`lower`][n-1];return{fdi:e,universal:t===1?9-n:t===2?8+n:t===3?25-n:24+n,name:a,eruption:o,roots:s,morphology:c,quadrant:t,position:n,upper:r,right:i,primary:!1,unit:`years`,fullName:`${r?`Maxillary`:`Mandibular`} ${i?`right`:`left`} ${a.toLowerCase()}`}}function eu(e,t){return e.find(e=>cl(e.name)===t)}var tu={tissues:[[`Enamel`,`The mineralized covering of the anatomical crown. It protects the underlying dentin.`],[`Dentin`,`Forms most of the tooth and surrounds the pulp. Dentinal tubules connect its outer regions with the pulp interface.`],[`Pulp`,`Vascular, innervated soft tissue within the chamber and root canal system.`],[`Cementum & periodontal ligament`,`Cementum covers the root. The periodontal ligament links the root to surrounding alveolar bone.`],[`Cervical region`,`The cementoenamel junction marks the boundary of anatomical crown and root.`]],surfaces:[[`Mesial / distal`,`Toward / away from the midline of the dental arch.`],[`Labial / buccal`,`Facing the lips / facing the cheek.`],[`Palatal / lingual`,`Facing the palate in the upper arch / the tongue.`],[`Incisal / occlusal`,`The cutting edge of anterior teeth / the chewing surface of posterior teeth.`]]};function nu(e){return[[`Restorative dentistry`,`Study the ${e.position<4?`incisal or cusp outline and proximal contours`:`occlusal relief and proximal contours`}. Compare the opposite-side tooth. Consider which features a restoration would need to reproduce.`],[`Endodontics`,`${e.upper&&e.position<4?`Anterior pulp spaces can be simple or branched.`:`Root count and canal count are not interchangeable.`} Review internal-anatomy references alongside the external root form. The mesh contains no segmented canals or pulp chamber.`],[`Orthodontics`,`Locate this tooth in its quadrant and compare its position with its neighbors. The typical eruption window is ${e.eruption} ${e.unit}; individual timing varies. Static alignment here does not establish an occlusal diagnosis.`],[`Oral surgery`,`${e.upper&&e.position>3?`Review the relationship of posterior maxillary roots to the maxillary sinus.`:!e.upper&&e.position>3?`Review mandibular canal relationships when studying posterior teeth.`:`Inspect the root length, contour, and curvature from multiple views.`}${e.position===8?` Third molars are often impacted: classify angulation with Winter and depth with Pell and Gregory, and weigh inferior alveolar nerve proximity for lower eights. No mesh is provided for this tooth.`:``} Surface geometry alone cannot establish patient-specific surgical relationships.`],[`Periodontics`,`Identify the cervical region and root surfaces. Compare single-rooted and multirooted forms; periodontal attachment and pocket depth are not represented.`],[`Oral pathology`,`${e.primary?`Primary teeth can develop caries that progresses rapidly through thinner enamel and dentin. `:``}${e.upper&&e.position>3?`Posterior maxillary teeth relate to the sinus; periapical infection here needs anatomical correlation, not mesh interpretation. `:!e.upper&&e.position>3?`Posterior mandibular roots relate to the mandibular canal; periapical changes need clinical and radiographic correlation. `:`Anterior teeth show caries and trauma patterns on accessible surfaces; pulp involvement needs clinical testing. `}Surface geometry alone cannot establish a pathological diagnosis.`],[`Operative & root canal treatment`,`${e.primary?`Primary teeth favor interim materials such as glass ionomer and stainless-steel crowns, and vital pulpotomy concepts differ from permanent endodontic treatment. Exfoliation timing guides every decision. `:e.position<4?`Anterior teeth favor adhesively bonded composite and lingual straight-line access for root canal treatment. `:`Posterior teeth often need cuspal coverage after root canal treatment, and rubber-dam isolation concepts start every adhesive step. `}Steps and materials here are teaching concepts that need supervised clinical training.`]]}var ru={adult:{label:`Adult`,count:32,description:`Complete permanent dentition, including third molars.`},child:{label:`Child`,count:20,description:`Complete primary dentition; not a scaled adult skull.`},mixed:{label:`Mixed`,count:24,description:`Representative early mixed dentition: permanent incisors and first molars, primary canines and molars. Eruption varies.`}};function iu(e){if(!ru[e])throw RangeError(`Unknown dentition stage`);return[1,2,3,4].flatMap(t=>e===`mixed`?[t*10+1,t*10+2,(t+4)*10+3,(t+4)*10+4,(t+4)*10+5,t*10+6]:Array.from({length:e===`child`?5:8},(n,r)=>(t+(e===`child`?4:0))*10+r+1))}var au={enamel:16249567,dentin:15054945,pulp:14174556,cementum:13148531,pdl:9684159,bone:13942690,gingiva:13597068},ou={bone:0,gingiva:1,pdl:2,cementum:3,enamel:4,dentin:5,pulp:6};function su(e){let t=e.map(([e,t,n=0])=>[e,t,n]);for(let e=0;e<3;e++){let e=[t[0]];for(let n=0;n<t.length-1;n++)for(let r of[.25,.75])e.push(t[n].map((e,i)=>e*(1-r)+t[n+1][i]*r));e.push(t.at(-1)),t=e}return t}function cu(e,t=1){let n=[],r=[];for(let[r,i,a=0]of e)for(let e=0;e<=32;e++){let o=e/32*Math.PI*2;n.push((a+i*Math.cos(o))/1e3,r/1e3,i*t*Math.sin(o)/1e3)}for(let t=0;t<e.length-1;t++)for(let e=0;e<32;e++){let n=t*33+e,i=n+32+1;r.push(n,i,n+1,i,i+1,n+1)}let i=new Mn;return i.setAttribute(`position`,new wn(n,3)),i.setIndex(r),i.computeVertexNormals(),i}function lu(e,t,n){let r=[],i=[],a=n*1e3;for(let n=0;n<e.length-1;n++)for(let o=0;o<8;o++){let s=o/8,c=e[n],l=e[n+1],u=c[0]+(l[0]-c[0])*s,d=c[1]+(l[1]-c[1])*s,f=(c[2]||0)+((l[2]||0)-(c[2]||0))*s;if(Math.abs(a)>d*t)continue;let p=Math.sqrt(Math.max(0,d*d-(a/t)**2));r.push(new U((f-p)/1e3,u/1e3)),i.push(new U((f+p)/1e3,u/1e3))}return r.length<2?new Mn:new ic(new Ss([...r,...i.reverse()]))}function uu(e){let t=$l(e);if(!t)throw RangeError(`Invalid FDI tooth number`);let{primary:n,position:r,upper:i}=t,a=r>=(n?4:6),o=a?i?3:2:!n&&i&&r===4?2:1,s=a?3:o,c=n?.76:1,l=(a?5:r>3?3.8:3.4)*c,u=(r===3?10:8)*c,d=(r===3?16:14)*c,f=new go;f.name=t.fullName,f.userData={fdi:e,schematic:!0,primary:n,rootCount:o,canalCount:s,description:`Representative educational geometry. Roots are spread in the section plane for inspection; canal variations, microscopic fibers and patient-specific dimensions are not modeled.`,sectionPlane:new vr(new K(0,0,-1),0),sectionEnabled:!1};let p=(t,n,r=.85)=>{n=su(n);let i=new cc({color:au[t],roughness:.55,side:2,transparent:t===`bone`||t===`gingiva`,opacity:t===`bone`?.18:t===`gingiva`?.7:1}),a=new Xn(cu(n,r),i);a.name=t,a.userData={tissue:t,fdi:e,profile:n,depth:r},a.onBeforeRender=()=>{f.userData.sectionPlane.set(new K(0,0,-1),f.userData.sectionAmount||0).applyMatrix4(f.matrixWorld)};let o=ou[t]*100+f.children.length,s=new Xn(new Mn,new cc({color:au[t],roughness:.8,side:2,polygonOffset:!0,polygonOffsetFactor:-1,polygonOffsetUnits:-(o+1)/50}));s.name=`${t} section`,s.userData={tissue:t,fdi:e,sectionCap:!0},s.visible=!1,s.renderOrder=o,a.add(s),f.add(a)};p(`bone`,[[-d-1,0],[-d-.8,l*1.5],[-3*c,l*1.5],[-2.4*c,0]],.9),p(`gingiva`,[[-3.5*c,0],[-3.2*c,l*1.56],[0,l*1.3],[1*c,l*.9],[1.1*c,0]],.9);let m=e=>[[0,0],[.1*c,l*.75*e],[u*.25,l*e],[u*.6*e,l*.99*e],[u*.78*e,l*(r<3?.98:.9)*e],[u*(r>3?.9:1)*e,l*(r===3?0:r<3?.8:.68)*e],[u*(r>3?.91:1.01)*e,0]];if(p(`enamel`,m(1),r<3?.56:.88),p(`dentin`,m(n?.89:.82),r<3?.56:.88),p(`dentin`,[[-3*c,0],[-2.5*c,l*.72],[-.4*c,l*.76],[c,l*.7],[2*c,0]],r<3?.56:.88),p(`pulp`,[[-2*c,0],[-1.5*c,l*.36],[u*.45,l*(n?.49:.31)],[u*.68,0]],.56),r>3)for(let e of[-1,1]){for(let[t,r]of[[`enamel`,1],[`dentin`,n?.89:.82]]){let n=e*l*.49*r;p(t,[[u*.65*r,0,n],[u*.78*r,l*.4*r,n],[u*.95*r,l*.36*r,n],[u*1.09*r,0,n]],.95)}let t=e*l*.24;p(`pulp`,[[u*.27,0,t],[u*.42,l*.16,t],[u*(n?.78:.67),0,t]],.7)}for(let e=0;e<o;e++){let t=o===1?0:(e/(o-1)-.5)*l*1.05,r=t*(n?1.9:1.45),s=(o===1?2.25:1.3)*c,u=e=>[[-d,0,r],[-d*.92,s*.26*e,r],[-d*.48,s*.8*e,t*1.25],[-.15*c,s*e,t],[0,0,t]];p(`pdl`,u(1.24)),p(`cementum`,u(1.12)),p(`dentin`,u(1));let f=!i&&a&&e===0?2:1;for(let e=0;e<f;e++){let n=f===2?(e-.5)*s*.65:0;p(`pulp`,[[-d,.07*c,r+n*.3],[-d*.5,.2*c,t*1.25+n],[-1.8*c,.36*c,t+n],[-.1*c,.4*c,t*.55+n*.4],[.8*c,.38*c,t*.25+n*.2],[1.4*c,0,t*.15]],.8)}}return f}function du(e,t,n=0){if(!Number.isFinite(n))throw RangeError(`Section offset must be finite`);e.userData.sectionEnabled=!!t,e.userData.sectionAmount=n,e.updateWorldMatrix(!0,!0),e.userData.sectionPlane.set(new K(0,0,-1),n).applyMatrix4(e.matrixWorld);for(let r of e.children){r.material.clippingPlanes=t?[e.userData.sectionPlane]:[],r.material.needsUpdate=!0;let i=r.children[0];i.visible=!!t,i.geometry.dispose(),i.geometry=t?lu(r.userData.profile,r.userData.depth,n):new Mn,i.position.z=n+1e-5+i.renderOrder*1e-7}}function fu(e,{only:t}={}){let n=iu(e).filter(e=>t===`upper`?e<30:t!==`lower`||e>=30),r=new go;r.name=`${e} schematic dental arches`,r.userData={stage:e,schematic:!0,toothCount:n.length,description:ru[e].description};let i=iu(e).length/4,a=e===`child`?.021:e===`mixed`?.027:.034;return n.forEach((e,t)=>{let n=$l(e),o=uu(e),s=(t%i+.5)/i*Math.PI*.58;o.position.set((n.right?-1:1)*a*Math.sin(s),n.upper?.012:-.012,a*1.3*Math.cos(s)),o.rotation.y=(n.right?-1:1)*s,n.upper&&(o.rotation.z=Math.PI);for(let e of o.children)[`bone`,`pdl`,`cementum`,`pulp`].includes(e.userData.tissue)&&(e.visible=!1);r.add(o)}),r}function pu(e=``,t=null){let n=new URLSearchParams(e||``);return n.get(`detail`)===`off`?!1:n.get(`detail`)===`on`||t!==`0`}async function mu(n,r,i){let{onSelect:a,onReady:o,onDetail:s,onToothSelect:c,onExitDetail:l,onExplode:u=()=>{},onPartsChanged:d=()=>{},onHover:f=()=>{},onProgress:p=()=>{},onOrient:m=()=>{},onModelsReady:h=()=>{}}=i,g=new wo,_=new lr(34,1,.001,10),v=new So({antialias:!0,alpha:!0});v.setPixelRatio(Math.min(devicePixelRatio,2)),v.outputColorSpace=k,v.localClippingEnabled=!0,n.append(v.domElement),v.domElement.setAttribute(`aria-label`,`Interactive 3D anatomy. Drag to rotate, scroll to zoom. Use the structure list and view buttons for keyboard access.`);let y=new il(_,v.domElement);y.enableDamping=!1,y.zoomToCursor=!0,y.minDistance=.008,y.maxDistance=1.2;let b=new wc(16777215,8160916,1.8);g.add(b);let x=new Fc(16775143,2.1);x.position.set(-1,2,3),g.add(x);let S=new Fc(13100287,1.1);S.position.set(2,0,-1),g.add(S);let C=`/atlas/models/omf.bin`;async function w(e,t){let n=await fetch(e);if(!n.ok)throw Error(`The anatomy geometry could not be loaded: ${e} (HTTP ${n.status}).`);let r=Number(n.headers.get(`content-length`))||0;if(!t||!r||!n.body)return n.arrayBuffer();let i=n.body.getReader(),a=[],o=0;for(;;){let{done:e,value:n}=await i.read();if(e)break;a.push(n),o+=n.length,t(Math.min(99,Math.round(o/r*100)))}let s=new Uint8Array(o),c=0;for(let e of a)s.set(e,c),c+=e.length;return t(100),s.buffer}let T=new Map([[C,await w(C,p)]]);function E(e,t){let n=new Mn;return n.setAttribute(`position`,new xn(new Float32Array(t,e.positions,e.vertexCount*3),3)),n.setAttribute(`normal`,new xn(new Int16Array(t,e.normals,e.vertexCount*3),3,!0)),n.setIndex(new xn(new Uint32Array(t,e.indices,e.indexCount),1)),n.computeBoundingBox(),n}let D=[];function O(e,t){let n=new Xn(t,new cc({color:ol[e.group].color,roughness:e.schematic?.9:.64,emissive:e.schematic?ol[e.group].color:0,emissiveIntensity:e.schematic?.16:0,metalness:0,side:2}));return n.userData.part=e,g.add(n),D.push(n),n}for(let e of r.parts)(e.bufferUrl||C)===C&&O(e,E(e,T.get(C)));let A=e=>{let t=new Float32Array(T.get(C),e.positions,e.vertexCount*3),n=[];for(let e=0;e<t.length;e+=3)n.push([t[e],t[e+1],t[e+2]]);return n},j=El(r.parts,A);for(let e of Dl(r.parts,A)){let{geometry:t,...n}=e;r.parts.push(n),O(n,t)}let ee=e=>{let t=document.createElement(`canvas`),n=t.getContext(`2d`),r=`36px "Inter", system-ui, sans-serif`;n.font=r,t.width=Math.ceil(n.measureText(e).width)+54,t.height=99;let i=t.getContext(`2d`);i.font=r,i.fillStyle=`rgba(255,255,255,0.94)`,i.strokeStyle=`rgba(23,36,47,0.22)`,i.lineWidth=3;let a=t.width-3,o=t.height-3;i.beginPath(),i.roundRect(3/2,3/2,a,o,21),i.fill(),i.stroke(),i.fillStyle=`#17242f`,i.textBaseline=`middle`,i.fillText(e,27,t.height/2);let s=new Wo(t);return s.anisotropy=4,{texture:s,ratio:t.width/t.height}},M=null,te=null,N=new Map;async function ne(){if(M)return M.manifest;te||=fetch(`/atlas/models/dental/manifest.json`).then(e=>{if(!e.ok)throw Error(`dental manifest ${e.status}`);return e.json()}).catch(e=>{throw te=null,ae=!0,e});let e=await te;return M||={manifest:e,buffers:{}},e}async function P(e){let t=await ne(),n=e?e(t):Object.keys(t.buffers||{dental:1});return await Promise.all(n.map(e=>{if(M.buffers[e])return null;if(!N.has(e)){let n=t.buffers?.[e]?.file;if(!n)throw Error(`no dental buffer named ${e}`);let r=t.buffers[e].bytes;N.set(e,w(`/atlas/models/dental/${n}`).then(t=>{if(t.byteLength!==r)throw Error(`${n} is ${t.byteLength} bytes, expected ${r}`);return M.buffers[e]=t,t}).catch(t=>{throw N.delete(e),ie.add(e),t}))}return N.get(e)})),M}let re=(e,t)=>M?!!Ul(M.manifest,e,t):!1,ie=new Set,ae=!1,F=e=>!ae&&e.length>0&&!e.some(e=>ie.has(e)),oe=e=>!!M&&e.every(e=>M.buffers[e]),se=e=>!M||ql(M.manifest,e).length>0,ce=new vr(new K(1,0,0),0),le={a:[1,0,0],b:[0,0,1],crossing:[0,1,0]};function I(e,t){let n=new K().fromArray(le[t.cutAxis]||le.a);n.applyAxisAngle(new K(0,0,1),we.degToRad(t.cutTilt||0)),n.applyAxisAngle(new K(0,1,0),we.degToRad(t.cutRotate||0)),n.normalize(),t.cutFlip&&n.negate();let r=new Qe().setFromObject(e),i=r.getCenter(new K),a=r.getSize(new K).length()/2||.01,o=i.dot(n)+((t.cutPosition??50)/100*2-1)*a;ce.set(n,-o)}let ue={tooth:.58,pdl:.26,bone:.2,pulp:1},de=new go;de.visible=!1;let fe=new Xn(new oc(.0016,20,14),new vn({color:1928571})),pe=new Xn(new oc(.0031,20,14),new vn({color:5548729,transparent:!0,opacity:.32})),me=new Ho(new Oo({transparent:!0,depthTest:!1}));me.position.set(0,.0072,0),de.add(fe,pe,me),g.add(de);let L=null;function he(){if(!de.visible)return;let e=_.position.distanceTo(de.position),t=2*Math.tan(we.degToRad(_.fov/2))*e/Math.max(1,v.domElement.clientHeight),n=t*21;me.scale.set(n*(me.userData.ratio||4),n,1),me.position.set(0,n*1.5,0);let r=t*3.4;fe.scale.setScalar(r/.0016),pe.scale.setScalar(r/.0016)}function ge(e){let t=j.find(t=>t.id===e)||null;if(L=t,de.visible=!!t,!t)return;de.position.fromArray(t.position);let{texture:n,ratio:r}=ee(t.name);me.material.map?.dispose(),me.material.map=n,me.material.needsUpdate=!0,me.userData.ratio=r}let R=new K(0,1.543,.005),z,B=null,V=``,_e=``,ve=!1,ye=new Map,be=new Set;function xe(e){n.dataset.resolution=e;let t=document.querySelector(`#resolution-status`);t&&(t.textContent=e)}async function Se(){if(z&&z.detail===!1){xe(`Optimized assembly detail`);return}if(!z||z.toothDetail||z.arches||z.age!==`adult`)return;let e=z.selected,t=D.find(t=>t.userData.part.id===e),n=ye.get(e);if(t){if(t.userData.highResolution){xe(`Original detail · ${(t.geometry.index.count/3).toLocaleString()} triangles`);return}if(!n){xe(`Optimized assembly detail`);return}if(!be.has(e)){be.add(e),xe(`Loading original surface detail…`);try{let r=await fetch(n.url);if(!r.ok)throw Error(`Mesh download failed`);let i=E(n,await r.arrayBuffer());t.geometry.dispose(),t.geometry=i,Ae=``,t.userData.highResolution=!0,z.selected===e&&xe(`Original detail · ${(n.indexCount/3).toLocaleString()} triangles`),Re()}catch{z.selected===e&&xe(`Original detail unavailable; optimized mesh retained`)}finally{be.delete(e)}}}}fetch(`/atlas/models/high-resolution/atlas.json`).then(e=>{if(!e.ok)throw Error(`No original detail catalogue`);return e.json()}).then(e=>{ye=new Map(e.parts.map(e=>[e.id,e])),Se()}).catch(()=>xe(`Optimized assembly detail`));function Ce(e){e.traverse(e=>{e.isMesh&&(e.geometry.dispose(),e.material.dispose())}),g.remove(e)}function H(e){let t=null,n=1/0,r=new K;for(let i of D){let a=cl(i.userData.part.name);if(!a||a<30!==e)continue;i.geometry.boundingBox.getCenter(r);let o=r.distanceTo(y.target);o<n&&(n=o,t=a)}return t}let W=null,Te=1/0,Ee=!1,De=0,Oe=0,ke=.55,Ae=``,je,Me=!1,Ne=0,Pe=!1,G=()=>z&&!B&&!z.isolated&&z.mode===`3d`;function Fe(e,t=performance.now()+300){We(Ue),Me=!0,Ne=e?t:0,n.dataset.normalStop=`true`}function Ie(e,t,r=_.position.distanceTo(y.target)){if(!G())return!1;if(t&&performance.now()<Ne)return Fe(!0,Ne),!0;if(De>0){let n=De+Math.log(e)*(e>1?45:150);return Le(n),n<=0&&Fe(t),!0}return e>1&&r*e>=ke-1e-6?(!Me||r<ke-1e-6?Fe(t):(Me=!1,n.dataset.normalStop=`false`,Le(Math.log(e)*45)),!0):(Me=!1,n.dataset.normalStop=`false`,!1)}function Le(e){u(we.clamp(e,0,100))}function Re(){let r=D.filter(e=>e.visible),i=r.map(e=>e.userData.part.id).join(`,`)+_.aspect,a=i!==Ae||Oe!==De;i!==Ae&&(je=hl(r.map(e=>({id:e.userData.part.id,group:e.userData.part.group,bounds:[e.geometry.boundingBox.min.toArray(),e.geometry.boundingBox.max.toArray()]})),_.aspect),Ae=i);let o=G()?De/100:0;Oe=De;for(let e of D){let t=e.geometry.boundingBox.getCenter(new K),n=new K(...ml(e.userData.part)),r=je.cells.get(e.userData.part.id);o<=.45||!r?e.position.copy(n).multiplyScalar(o/.45):e.position.copy(n).lerp(new K(r.x-t.x,r.y+R.y-t.y,-t.z),(o-.45)/.55)}y.enableRotate=o<.8,y.mouseButtons.LEFT=o<.8?e.ROTATE:e.PAN,y.touches.ONE=o<.8?t.ROTATE:t.PAN,y.zoomToCursor=o===0,n.dataset.explode=String(De),n.dataset.zoomStage=o===0?`assembled`:o>=.95?`inventory`:`separating`,o>0&&a?We(o>.45?`anterior`:Ue,!0):He()}let ze=new K,Be={left:null,superior:null,anterior:null};function Ve(){let e=_.quaternion.clone().invert();for(let[t,n]of[[`left`,[1,0,0]],[`superior`,[0,1,0]],[`anterior`,[0,0,1]]])Be[t]=ze.fromArray(n).applyQuaternion(e).toArray();m(Be)}function He(){he(),v.render(g,_),Ve();let e=_.position.distanceTo(y.target),t=W!==null&&e<W-1e-6,n=W!==null&&e>W+1e-6,r=W;if(W=e,Ee||Pe||!t&&!n||!Ie(e/r,!0,r)){if(!Ee&&!ve&&z?.toothDetail&&n&&e>Te){ve=!0,queueMicrotask(()=>{l(),ve=!1});return}if(!Ee&&t&&z?.autoDetail&&!z.toothDetail&&De===0&&z.mode===`3d`&&!ve){let e=D.find(e=>e.userData.part.id===z.selected),t=e&&/^Gingiva of (upper|lower) jaw$/.exec(e.userData.part.name)?.[1],n=B?B.children.find(e=>e.userData.fdi===z.fdi):e,r=B?z.fdi:t?H(t===`upper`):e&&cl(e.userData.part.name);r&&n?.visible&&_.position.distanceTo(new Qe().setFromObject(n).getCenter(new K))<.055&&(ve=!0,queueMicrotask(()=>{s(r,{periodontium:!!t}),ve=!1}))}}}let Ue=`oblique`;function We(e=`oblique`,t=!1){Ee=!0,Me=!1,Ne=0,n.dataset.normalStop=`false`,Ue=e;let r=R.clone(),i=.3;if(t&&z?.toothDetail&&z.perioFocus&&B?.visible){y.target.set(0,0,0),_.up.set(0,1,0),_.position.set(0,0,0).add(new K(.55,.16,1).normalize().multiplyScalar(.032)),_.far=1,_.updateProjectionMatrix(),y.update(),Te=.0528,He(),Ee=!1;return}if(t&&z){let e=new Qe;B?.visible?e.expandByObject(B):D.filter(e=>e.visible).forEach(t=>e.expandByObject(t)),e.isEmpty()||(r=e.getCenter(new K),i=e.getSize(new K).length(),z?.mode===`models`&&_.aspect<.9&&(r.y-=i*.22))}let a=Math.max(.04,i*(z?.toothDetail?B?.userData.published?3.2:1.5:2.2)/Math.max(.62,Math.min(_.aspect,1)));if(De>0&&G()){let t=new Qe;if(D.filter(e=>e.visible).forEach(e=>t.expandByObject(e)),!t.isEmpty()){r=t.getCenter(new K);let e=t.getSize(new K);a=Math.max(e.y,e.x/_.aspect)/(2*Math.tan(we.degToRad(_.fov/2)))*1.25+e.z/2,a=Math.max(a,ke)}De>45&&(e=`anterior`)}else!B&&!z?.isolated&&(ke=a);y.maxDistance=Math.max(1.2,a*2),_.far=Math.max(B?1:10,a*4),_.updateProjectionMatrix(),z?.toothDetail&&(Te=a*1.65),y.target.copy(r),_.up.set(0,1,0),_.position.copy(r).add(new K(...{anterior:[0,0,1],lateral:[1,0,0],inferior:[0,-1,.01],oblique:[.65,.12,1]}[e]).normalize().multiplyScalar(a)),y.update(),He(),Ee=!1}let Ge=new ResizeObserver(()=>{let{width:e,height:t}=n.getBoundingClientRect();e&&t&&(_.aspect=e/Math.max(t,1),_.updateProjectionMatrix(),v.setSize(e,t),De>0?Re():B?We(Ue,!0):He())});Ge.observe(n),y.addEventListener(`change`,He);let Ke=new Map,qe=!1,Je=e=>e.pointerType===`touch`?12:5,Ye=null;v.domElement.addEventListener(`pointerdown`,e=>{Ke.size===0&&(qe=!1),Ke.set(e.pointerId,{x:e.clientX,y:e.clientY}),Ke.size>1&&(qe=!0),Ye=Ke.size===1?{x:e.clientX,y:e.clientY}:null}),v.domElement.addEventListener(`pointercancel`,e=>{Ke.delete(e.pointerId),qe=!0,Ye=null});let Xe=new U,Ze=new Jc,$e=!1,et=null;function tt(e,t){let n=v.domElement.getBoundingClientRect();return Ze.setFromCamera(Xe.set((e-n.left)/n.width*2-1,-(t-n.top)/n.height*2+1),_),Ze.intersectObjects(B?.visible?[B]:D.filter(e=>e.visible),!0)[0]}v.domElement.addEventListener(`pointermove`,e=>{let t=Ke.get(e.pointerId);t&&Math.hypot(e.clientX-t.x,e.clientY-t.y)>Je(e)&&(qe=!0),Ye&&Math.hypot(e.clientX-Ye.x,e.clientY-Ye.y)>Je(e)&&(Ye=null),!(e.pointerType===`touch`||$e)&&($e=!0,requestAnimationFrame(()=>{$e=!1;let t=tt(e.clientX,e.clientY)?.object.userData,n=t?.part,r=n?n.id:t?.tissue?`tissue:${t.tissue}`:null;r!==et&&(et=r,f(n||null,{x:e.clientX,y:e.clientY}))}))}),v.domElement.addEventListener(`pointerleave`,()=>{et=null,f(null)}),v.domElement.addEventListener(`pointerup`,e=>{let t=!!Ke.get(e.pointerId)&&Ke.size===1&&!qe;if(Ke.delete(e.pointerId),!t||!Ye||Math.hypot(e.clientX-Ye.x,e.clientY-Ye.y)>Je(e))return;Ye=null;let n=v.domElement.getBoundingClientRect(),r=new Jc;r.setFromCamera(new U((e.clientX-n.left)/n.width*2-1,-(e.clientY-n.top)/n.height*2+1),_);let i=r.intersectObjects(B?.visible?[B]:D.filter(e=>e.visible),!0).filter(e=>{let t=e.object;for(;t;){if(!t.visible)return!1;t=t.parent}return!0});if(!i.length&&De>45&&!B){let t=new K,r=e.pointerType===`touch`?24:16,a;for(let i of D.filter(e=>e.visible)){i.geometry.boundingBox.getCenter(t).add(i.position).project(_);let o=Math.hypot((t.x+1)*n.width/2-(e.clientX-n.left),(1-t.y)*n.height/2-(e.clientY-n.top));t.z>=-1&&t.z<=1&&o<r&&(r=o,a=i)}a&&i.push({object:a})}if(i.length){let e=i[0].object.userData;e.part?a(e.part.id):e.fdi&&!z.toothDetail&&c(e.fdi)}else z.toothDetail||a(null)});let nt={landmarks:()=>j.map(e=>({...e})),prefetchModels:e=>P(t=>ql(t,e)).catch(()=>{}),modelManifest:()=>M?.manifest||null,publishedFor:(e,t)=>re(e,t),publishedArch:()=>B?.userData.publishedArch||null,faceCut(){if(!B||!z)return;I(B,z);let e=new Qe().setFromObject(B).getCenter(new K),t=_.position.distanceTo(y.target)||.04;Ee=!0,y.target.copy(e),_.position.copy(e).addScaledVector(ce.normal,-t),_.up.set(0,1,0),Math.abs(ce.normal.y)>.9&&_.up.set(0,0,-1),_.updateProjectionMatrix(),y.update(),He(),Ee=!1},publishedTooth:()=>B?.userData.published?{...B.userData.published,tissues:B.userData.tissues}:null,modelGroups:e=>M?Il(M.manifest,e):[],showLandmark(e){ge(e),He()},update(e){let t=De;z=e,De=Number.isFinite(e.explode)?we.clamp(e.explode,0,100):0;let n=e.mode===`models`?`model-${e.modelView}`:e.toothDetail?`tooth-${e.fdi}-${e.toothSource}`:e.arches||e.age!==`adult`?`${e.age}-${e.archSource}-${e.toothSource}`:``;if(n!==V){if(Te=1/0,B&&Ce(B),B=null,e.mode===`models`){let t=M?Ll(M.manifest,e.modelView):null;t&&oe(t)?B=Fl(M.manifest,M.buffers,e.modelView):(!t||F(t))&&P(t=>Ll(t,e.modelView)).then(()=>{V=``,z&&nt.update(z),h(),nt.view(`oblique`,!0)}).catch(e=>d({failed:1,message:e.message}))}else if(n){let t=e.age===`adult`?e.toothDetail?Gl(M?.manifest,M?.buffers,e.fdi,e.toothSource):e.archSource===`drawn`?null:Jl(M?.manifest,M?.buffers,e.toothSource):null,n=M?e.toothDetail?Wl(M.manifest,e.fdi,e.toothSource):ql(M.manifest,e.toothSource):null,r=!t&&e.age===`adult`&&e.archSource!==`drawn`&&(!M||F(n)&&(e.toothDetail?re(e.fdi,e.toothSource):se(e.toothSource)));t?B=t:(B=r?null:e.toothDetail?uu(e.fdi):fu(e.age),r&&xe(`Loading the published model`),r&&P(t=>e.toothDetail?Wl(t,e.fdi,e.toothSource):ql(t,e.toothSource)).then(()=>{V=``,z&&nt.update(z),h(),nt.view(`oblique`,!0)}).catch(e=>{xe(`Published model unavailable: ${e.message}`),V=``,z&&nt.update(z)}))}V=n,_e=``,B&&g.add(B),_.far=B?1:10,_.updateProjectionMatrix(),B&&(e.mode===`models`||B.userData.published||B.userData.publishedArch)&&requestAnimationFrame(()=>We(`oblique`,!0))}if(B&&e.mode!==`models`&&!B.userData.published&&!B.userData.publishedArch?xe(`Schematic teaching geometry`):Se(),B&&e.mode===`models`){xe(B.userData.view.caption);for(let t of B.children){let n=t.userData.modelPart;t.visible=!e.hiddenTissues.has(n.group);let r=e.opacity?.get(`model-${n.group}`)??1;t.material.transparent=r<1,t.material.opacity=r,t.material.depthWrite=r>=1}}if(B?.userData.publishedArch){xe(B.userData.publishedArch.caption);for(let t of B.children){t.visible=!e.hiddenTissues.has(t.userData.tissue);let n=e.opacity?.get(`model-${t.userData.tissue}`)??1;t.material.transparent=n<1,t.material.opacity=n,t.material.depthWrite=n>=1}}if(B&&e.toothDetail&&B.userData.published){let t=B.userData.published;xe(t.caption),I(B,e),v.clippingPlanes=e.cutaway?[ce]:[];for(let t of B.children){let n=t.userData.tissue;t.visible=!e.hiddenTissues.has(n);let r=e.opacity?.get(`model-${n}`)??ue[n]??1;t.material.transparent=r<1,t.material.opacity=r,t.material.depthWrite=r>=1,t.material.needsUpdate=!0}He()}else if(B&&e.toothDetail){v.clippingPlanes=[];let t=`${e.cutaway}-${e.sectionDepth}`;t!==_e&&(du(B,e.cutaway,e.sectionDepth),_e=t),B.children.forEach(t=>t.visible=!e.hiddenTissues.has(t.userData.tissue))}B?.userData.published||(v.clippingPlanes=[]);for(let t of D){let n=t.userData.part;t.visible=!B&&!e.hidden?.has(n.id)&&(!n.schematic||e.schematic!==!1)&&(e.isolated?n.id===e.selected:e.layers.has(n.group)||e.masticatory!==!1&&al.has(n.id));let r=n.id===e.selected;t.material.color.set(r?`#54aab9`:ol[n.group].color),t.material.emissive.set(r?`#12383e`:`#000000`);let i=e.opacity?.get(n.group)??1;t.material.transparent=i<1&&!r,t.material.opacity=t.material.transparent?i:1,t.material.depthWrite=!t.material.transparent}Re(),L&&(De>0||B)&&ge(null),t>0&&De===0&&We(Ue)},view:We,zoom(e,t=!1){if(Ie(e,t))return;let n=!z.toothDetail&&!B&&D.find(e=>e.userData.part.id===z.selected&&cl(e.userData.part.name)&&e.visible);if(e<1&&n){let t=new Qe().setFromObject(n).getCenter(new K);_.position.lerp(t,1-e),y.target.lerp(t,1-e)}else _.position.sub(y.target).multiplyScalar(e).add(y.target);Pe=!0,y.update(),He(),Pe=!1},dispose(){v.domElement.removeEventListener(`wheel`,rt,!0),Ge.disconnect(),y.dispose(),D.forEach(e=>{e.geometry.dispose(),e.material.dispose()}),B&&Ce(B),v.dispose()}};function rt(e){e.preventDefault(),e.stopImmediatePropagation();let t=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?n.clientHeight:1);nt.zoom(Math.exp(we.clamp(t,-120,120)*.002),!0)}v.domElement.addEventListener(`wheel`,rt,{capture:!0,passive:!1}),_.aspect=n.clientWidth/n.clientHeight,_.updateProjectionMatrix(),We(),o();let it=r.parts.filter(e=>e.bufferUrl&&e.bufferUrl!==C);return it.length&&(async()=>{let e=[...new Set(it.map(e=>e.bufferUrl))];try{for(let t of e)T.set(t,await w(t))}catch(e){d({pending:0,failed:it.length,message:e.message});return}for(let e of it)O(e,E(e,T.get(e.bufferUrl)));Ae=``,z&&nt.update(z),d({pending:0,failed:0})})(),nt}var hu={primary:[`Primary tooth tissues and development`,`https://www.ncbi.nlm.nih.gov/books/NBK573074/`],anterior:[`Anterior pulp-space anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK618377/`],mb2:[`AAE: canal complexity and MB2`,`https://www.aae.org/specialty/technology-in-endodontics-a-double-edged-sword/`],upperPremolar:[`Maxillary premolars: CBCT study`,`https://pmc.ncbi.nlm.nih.gov/articles/PMC6114071/`],lowerPremolar:[`Mandibular premolars: systematic review`,`https://pmc.ncbi.nlm.nih.gov/articles/PMC3881342/`],lowerMolar:[`Mandibular first molars: anatomical study`,`https://pmc.ncbi.nlm.nih.gov/articles/PMC3263621/`],secondMolar:[`Mandibular second molars: systematic review`,`https://pubmed.ncbi.nlm.nih.gov/35282577/`],cShape:[`C-shaped canal systems: review`,`https://pubmed.ncbi.nlm.nih.gov/24483229/`],standards:[`AAE treatment standards: anatomical considerations`,`https://www.aae.org/specialty/wp-content/uploads/sites/2/2018/04/TreatmentStandards_WhitePaper_v1.pdf`]},gu=[{canals:`Usually 1`,roots:[`Single root`],map:[`Main`],chamber:`The coronal pulp space narrows into the root canal. Its size changes with age and dentin deposition.`,variant:`Accessory branches, apical ramifications, and unusual curvatures remain possible.`,source:`anterior`},{canals:`Usually 1`,roots:[`Single root`],map:[`Main`],chamber:`Follow the chamber-to-canal transition within a relatively narrow anterior tooth.`,variant:`Do not infer internal curvature or an uncomplicated canal from a small external crown.`,source:`anterior`},{canals:`Usually 1`,roots:[`Single root`],map:[`Main`],chamber:`The pulp chamber continues into a long root canal; internal dimensions are not uniform along its course.`,variant:`Canal shape, curvature, and accessory anatomy vary. The apex and canal exit need not coincide.`,source:`anterior`},{canals:`Commonly 2`,roots:[`Buccal`,`Palatal`],map:[`B`,`P`],chamber:`Buccal and palatal canals can be present even within a single external root.`,variant:`One-, two-, and three-canal configurations are reported. Root count alone cannot predict canal count.`,source:`upperPremolar`},{canals:`Often 1 or 2`,roots:[`Usually single; division possible`],map:[`B`,`P`],chamber:`A canal can remain single, divide, or rejoin; the illustrated two-canal arrangement is one teaching example.`,variant:`Do not interpret one apical canal as proof that the entire canal system is single.`,source:`upperPremolar`},{canals:`Commonly 3 or 4; anticipate MB2`,roots:[`Mesiobuccal`,`Distobuccal`,`Palatal`],map:[`MB1`,`MB2`,`DB`,`P`],chamber:`MB1 and MB2 belong to the mesiobuccal root; DB and P correspond to distobuccal and palatal roots.`,variant:`MB2 is common, not an exceptional finding. Canals may merge and have interconnections.`,source:`mb2`},{canals:`Commonly 3 or 4`,roots:[`Mesiobuccal`,`Distobuccal`,`Palatal`],map:[`MB1`,`MB2`,`DB`,`P`],chamber:`The illustrated arrangement shows two mesiobuccal canals. Actual chamber and root form are variable.`,variant:`Root fusion, communicating canals, and complex configurations may be present.`,source:`mb2`},{canals:`Highly variable`,roots:[`Variable; fusion possible`],map:[],chamber:`A single standard chamber or orifice map would misrepresent third-molar variability.`,variant:`Use tooth-specific evidence; this atlas intentionally provides no universal canal map for third molars.`,source:`standards`}],_u=[{canals:`1 or 2 within a usual single root`,roots:[`Single root`],map:[`B`,`L`],chamber:`A second lingual canal can coexist with a buccal canal in a narrow root. The two may join.`,variant:`The two-canal diagram highlights an important variant, not the configuration of every incisor.`,source:`mb2`},{canals:`1 or 2 within a usual single root`,roots:[`Single root`],map:[`B`,`L`],chamber:`Consider the buccolingual dimension of the pulp space, including a possible second canal.`,variant:`A single root or a single canal exit does not exclude two canals along part of the root.`,source:`anterior`},{canals:`Usually 1; 2 possible`,roots:[`Usually single`],map:[`Main`],chamber:`The chamber narrows into the root; internal branching and additional canals can occur.`,variant:`The illustrated single canal is a teaching baseline, not a guarantee of simple anatomy.`,source:`anterior`},{canals:`Often 1; division is important`,roots:[`Usually single`],map:[`B`,`L`],chamber:`A canal may divide within the root. A coronal single canal does not establish a single apical pathway.`,variant:`Bifurcation, additional foramina, and C-shaped configurations have been reported.`,source:`lowerPremolar`},{canals:`Often 1; additional canals possible`,roots:[`Usually single`],map:[`Main`],chamber:`The illustrated single pathway is a common starting pattern for study.`,variant:`Root and canal complexity varies; additional canals and divisions remain possible.`,source:`lowerPremolar`},{canals:`Commonly 3 or 4`,roots:[`Mesial`,`Distal`],map:[`MB`,`ML`,`D`],chamber:`The mesial root commonly contains MB and ML canals; the distal root can contain one or two canals.`,variant:`Isthmuses, apical deltas, and additional roots occur. The map shows a three-canal example.`,source:`lowerMolar`},{canals:`Commonly 3; other patterns occur`,roots:[`Mesial`,`Distal`],map:[`MB`,`ML`,`D`],chamber:`The illustrated two-root arrangement has two mesial canals and one distal canal.`,variant:`A C-shaped root canal system is an important alternative, particularly in mandibular second molars.`,source:`secondMolar`},{canals:`Highly variable`,roots:[`Variable; fusion possible`],map:[],chamber:`No single root or canal configuration adequately represents mandibular third molars.`,variant:`Patient-specific canal form and neighboring anatomy cannot be derived from this reference.`,source:`standards`}];function vu(e){return e.primary?{canals:e.position<4?`Often one; variants occur`:`Variable, with accessory anatomy`,roots:[e.roots],map:[],chamber:`Primary teeth have relatively large pulp spaces and thinner surrounding hard tissues. Physiological root resorption changes the anatomy as exfoliation approaches.`,variant:`Permanent-tooth canal maps must not be applied directly to primary molars. Their developing successors and resorbing roots require separate study.`,source:`primary`}:(e.upper?gu:_u)[e.position-1]}var yu=[{name:`Type I`,sequence:`1`,description:`One canal from chamber to exit.`,paths:[`M90 25V185`]},{name:`Type II`,sequence:`2–1`,description:`Two canals merge into one.`,paths:[`M65 25V75Q65 100 90 110V185`,`M115 25V75Q115 100 90 110`]},{name:`Type III`,sequence:`1–2–1`,description:`One canal divides and then rejoins.`,paths:[`M90 25V55Q50 90 90 145V185`,`M90 55Q130 90 90 145`]},{name:`Type IV`,sequence:`2`,description:`Two separate canals continue to separate exits.`,paths:[`M65 25V185`,`M115 25V185`]},{name:`Type V`,sequence:`1–2`,description:`One canal divides into two separate exits.`,paths:[`M90 25V95Q65 115 65 140V185`,`M90 95Q115 115 115 140V185`]},{name:`Type VI`,sequence:`2–1–2`,description:`Two merge, then divide again.`,paths:[`M65 25V50Q65 75 90 85V115Q65 140 65 155V185`,`M115 25V50Q115 75 90 85M90 115Q115 140 115 155V185`]},{name:`Type VII`,sequence:`1–2–1–2`,description:`One divides, rejoins, and divides again.`,paths:[`M90 25V45Q50 70 90 110V125Q65 150 65 165V185`,`M90 45Q130 70 90 110M90 125Q115 150 115 165V185`]},{name:`Type VIII`,sequence:`3`,description:`Three separate canals continue to separate exits.`,paths:[`M55 25V185`,`M90 25V185`,`M125 25V185`]}],bu=[[`Pulp horns`,`Coronal extensions of the pulp toward cusp or incisal regions.`],[`Chamber floor & orifices`,`In multirooted teeth, canal entrances are related to the chamber floor. A map is an orientation aid, not an access outline.`],[`Isthmus`,`A narrow communication between canals; it can be incompletely represented by a simple canal-count classification.`],[`Lateral / accessory canals`,`Smaller branches connecting the main pulp space with the external root surface.`],[`Apical ramifications`,`Branching near the root end. Multiple exits can occur.`],[`Apical foramen`,`An opening of the canal system at the root surface; it need not lie at the anatomical tip.`],[`C-shaped system`,`A canal arrangement with a C-like cross-section at some levels. Its configuration can change along the root.`]],xu=[[`Oral gingiva anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK560662/`],[`Histology of the periodontium`,`https://www.ncbi.nlm.nih.gov/books/NBK570604/`],[`AAP: probing, attachment levels, and furcations`,`https://www.perio.org/periodontal-education/3deducationalanimations/`],[`Periodontal anatomy (Wheeler / Scheid teaching chapter)`,`https://downloads.lww.com/wolterskluwer_vitalstream_com/sample-content/9781608317462_Scheid/samples/Chapter07.pdf`]],Su=[{id:`enamel`,name:`Enamel`,color:`#f5f0df`,text:`Mineralized covering of the anatomical crown. The enamel–dentin junction separates it from underlying dentin.`},{id:`dentin`,name:`Dentin`,color:`#e8c985`,text:`The main hard-tissue body of the tooth, surrounding the pulp and extending from crown into root.`},{id:`pulp`,name:`Pulp & root canal`,color:`#ce626b`,text:`The vascular, innervated tissue occupies the chamber and canal system. This generic section does not depict a particular tooth’s full canal configuration.`},{id:`cementum`,name:`Cementum`,color:`#b8ab7d`,text:`Mineralized root covering that provides attachment for periodontal ligament fibers.`},{id:`pdl`,name:`Periodontal ligament`,color:`#80a6ae`,text:`Connective tissue between root cementum and alveolar bone. It contributes to support, sensory function, and adaptation to loading.`},{id:`bone`,name:`Alveolar bone`,color:`#d4baa2`,text:`Bone forms the tooth socket. The alveolar crest is its coronal boundary beside the tooth.`},{id:`gingiva`,name:`Gingiva`,color:`#cc8792`,text:`The gingiva surrounds the cervical tooth region. Free, attached, and interdental portions have different relationships to the tooth and neighboring mucosa.`},{id:`sulcus`,name:`Gingival sulcus`,color:`#9c5670`,text:`The crevice between tooth and marginal gingiva. Sulcular epithelium lines its soft-tissue wall.`},{id:`attachment`,name:`Junctional epithelium`,color:`#936ba0`,text:`Epithelium attached to the tooth at the base of the sulcus. It forms part of the dentogingival seal.`}],Cu=[[`Free gingiva`,`The marginal collar surrounds the tooth and forms the outer wall of the gingival sulcus.`],[`Attached gingiva`,`Firm gingiva bound to underlying tissues. The mucogingival junction separates it from more mobile alveolar mucosa where that junction is present.`],[`Interdental papilla`,`Gingival tissue fills the space beneath the proximal contact. Its form relates to the contact and neighboring tooth contours.`],[`Supracrestal tissue attachment`,`Junctional epithelium and supracrestal connective tissue attachment together occupy the region between the sulcus base and the alveolar crest.`],[`Root trunk & furcation`,`The root trunk extends from the cervical region to root separation. A furcation is the region between roots of a multirooted tooth.`],[`Gingival phenotype`,`Thickness and contour vary. Healthy pigmentation also varies; color alone is not a diagnosis.`]],wu=[[`Probing depth`,`Think of the distance from the gingival margin to the base reached by a periodontal probe. It is not the same as attachment level.`],[`Clinical attachment level`,`Uses a fixed reference, usually the cementoenamel junction. Gingival margin position must be considered when relating it to probing depth.`],[`Recession`,`An apically positioned gingival margin can expose root surface. A shallow sulcus does not by itself demonstrate intact attachment.`],[`Furcation involvement`,`Loss of supporting tissue can expose the region between roots. Root number and divergence shape the anatomy of this region.`]];function Tu(e=`pulp`,t=new Set(Su.map(e=>e.id))){let n=(n,r)=>`<g class="tissue ${e===n?`highlighted`:``}" data-tissue="${n}" style="opacity:${t.has(n)?1:.07}">${r}</g>`;return`<svg class="tooth-section" viewBox="0 0 620 570" role="img" aria-label="Schematic longitudinal section of a single-rooted tooth and periodontium. Not to scale; use the labeled tissue buttons to explore.">
    <defs><pattern id="trabeculae" width="21" height="25" patternUnits="userSpaceOnUse"><path d="M0 0 21 25M21 0 0 25" stroke="#bba08c" stroke-width="1" opacity=".35"/></pattern></defs>
    ${n(`bone`,`<path d="M165 260Q193 248 217 278L259 481Q269 521 310 528Q351 521 361 481L403 278Q427 248 455 260V548H165Z" fill="#d4baa2"/><path d="M165 260Q193 248 217 278L259 481Q269 521 310 528Q351 521 361 481L403 278Q427 248 455 260V548H165Z" fill="url(#trabeculae)"/>`)}
    ${n(`gingiva`,`<path d="M165 262V219Q182 196 216 204L233 249 246 302Q210 275 165 293ZM455 262V219Q438 196 404 204L387 249 374 302Q410 275 455 293Z" fill="#cc8792"/>`)}
    ${n(`pdl`,`<path d="M224 238Q235 353 278 494Q291 526 310 524Q329 526 342 494Q385 353 396 238L383 238Q374 353 329 489Q319 510 310 510Q301 510 291 489Q246 353 237 238Z" fill="#80a6ae"/>`)}
    ${n(`cementum`,`<path d="M235 229Q246 350 289 490Q301 516 310 515Q319 516 331 490Q374 350 385 229Z" fill="#b8ab7d"/>`)}
    ${n(`dentin`,`<path d="M242 217Q250 338 296 486Q302 501 310 503Q318 501 324 486Q370 338 378 217L388 145Q388 105 353 97Q331 90 310 99Q289 90 267 97Q232 105 232 145Z" fill="#e8c985"/>`)}
    ${n(`enamel`,`<path d="M225 231Q218 202 210 156Q200 102 234 69Q257 49 285 65L310 81 335 65Q363 49 386 69Q420 102 410 156Q402 202 395 231L378 217 388 145Q388 105 353 97Q331 90 310 99Q289 90 267 97Q232 105 232 145L242 217Z" fill="#f5f0df" stroke="#d5cfc1" stroke-width="1.5"/>`)}
    ${n(`pulp`,`<path d="M282 154Q279 177 277 208Q280 244 293 262L305 493 310 505 315 493 327 262Q340 244 343 208Q341 177 338 154L325 188Q310 180 295 188Z" fill="#ce626b"/><path d="M307 475q-16 10-14 21M313 480q18 4 15 15" fill="none" stroke="#ce626b" stroke-width="3"/>`)}
    ${n(`sulcus`,`<path d="m215 205 13 28m177-28-13 28" stroke="#9c5670" stroke-width="5" stroke-linecap="round"/>`)}
    ${n(`attachment`,`<path d="m228 234 5 19m159-19-5 19" stroke="#936ba0" stroke-width="7" stroke-linecap="round"/>`)}
    <g fill="none" stroke="#8295a1" stroke-width="1"><path d="M238 100H147L123 85H38"/><path d="M259 175H150L128 160H38"/><path d="M310 217H139L121 220H38"/><path d="M268 416H147L123 430H38"/><path d="M360 400H462L485 420H582"/><path d="M433 340H582"/><path d="M425 225H470L490 207H582"/><path d="M401 212H455L475 166H582"/><path d="M390 246H450L480 278H582"/></g>
    <g font-family="DM Sans, sans-serif" font-size="12" fill="#506a7c"><text x="38" y="77">Enamel</text><text x="38" y="152">Dentin</text><text x="38" y="213">Pulp chamber</text><text x="38" y="446">Cementum</text><text x="582" y="438" text-anchor="end">Periodontal ligament</text><text x="582" y="333" text-anchor="end">Alveolar bone</text><text x="582" y="199" text-anchor="end">Gingiva</text><text x="582" y="158" text-anchor="end">Gingival sulcus</text><text x="582" y="294" text-anchor="end">Junctional epithelium</text></g>
    <text x="310" y="565" text-anchor="middle" fill="#8295a1" font-size="10">Generic single-rooted teaching section · Not to scale</text>
  </svg>`}var Eu=[{title:`Dental sensation & local anesthesia anatomy`,source:[`Mandibular nerve anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK507820/`],sections:[[`Trigeminal divisions`,`V2 supplies the maxillary region; V3 supplies the mandibular region and carries motor fibers to the muscles of mastication.`],[`Inferior alveolar nerve`,`Enters the mandibular foramen and travels within the mandibular canal. Its dental branches supply the lower teeth.`],[`Lingual and buccal nerves`,`The lingual nerve carries general sensation from the anterior tongue and lingual gingiva. The buccal nerve supplies the cheek and buccal gingiva in the mandibular molar region.`],[`Mental nerve`,`Emerges through the mental foramen to supply the lower lip and chin region. Pulpal and soft-tissue innervation should be studied separately.`]]},{title:`Oral mucosa & examination landmarks`,source:[`Oral cavity anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK545271/`],sections:[[`Vestibule and oral cavity proper`,`The vestibule lies between the lips or cheeks and the teeth. The oral cavity proper lies within the dental arches.`],[`A systematic anatomical tour`,`Identify the labial and buccal mucosa, vestibules, gingiva, hard palate, tongue surfaces, and floor of the mouth. Compare paired structures.`],[`Useful landmarks`,`Locate the labial and lingual frenula, incisive papilla, palatal rugae, and the region behind the last mandibular molar. These are study landmarks rather than a complete examination protocol.`]]},{title:`Salivary glands & duct openings`,source:[`Salivary gland anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK538325/`],sections:[[`Major glands`,`The paired parotid, submandibular, and sublingual glands contribute saliva. Minor glands are distributed within oral tissues.`],[`Parotid duct`,`Crosses the masseter and opens on the buccal mucosa near the maxillary second molar. Parotid and duct meshes are not included here.`],[`Submandibular and sublingual regions`,`Study the floor of the mouth and the sublingual caruncles near the lingual frenulum. Compare the submandibular and sublingual gland meshes with surrounding muscles.`]]},{title:`Tongue anatomy & innervation`,source:[`Tongue anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK507782/`],sections:[[`Intrinsic and extrinsic muscles`,`Intrinsic muscles alter tongue shape. Extrinsic muscles, including genioglossus and hyoglossus, relate the tongue to surrounding structures.`],[`Sensation and taste`,`The lingual nerve conveys general sensation from the anterior two-thirds; chorda tympani carries taste from much of this region. Glossopharyngeal innervation serves the posterior third.`],[`Motor supply`,`Hypoglossal innervation supplies most tongue muscles. Palatoglossus is the usual exception, supplied through the pharyngeal plexus.`]]},{title:`Muscles of mastication`,source:[`Mastication muscle anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK541027/`],sections:[[`Masseter`,`Connects the zygomatic arch region to the lateral mandibular ramus and angle. Its major action is mandibular elevation.`],[`Temporalis`,`Passes from the temporal fossa to the coronoid process. It contributes to elevation, with posterior fibers contributing to retrusion.`],[`Medial pterygoid`,`Attaches to the medial ramus and angle region, contributing to elevation and side-to-side movement.`],[`Lateral pterygoid`,`Relates to the mandibular condylar neck and joint complex. It contributes to protrusion and coordinated mandibular movement. These four muscles are reference text only in this release.`]]},{title:`Palate, speech & swallowing`,source:[`Palate anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557817/`],sections:[[`Hard palate`,`The bony palate separates oral and nasal cavities. The maxillary palatine processes and palatine bones contribute to it.`],[`Soft palate`,`A mobile posterior continuation participates in swallowing and speech. Compare tensor and levator veli palatini in the soft-tissue layer.`],[`Posterior landmarks`,`The palatoglossal and palatopharyngeal arches relate the palate to the tongue and pharynx. The soft palate is not represented as a complete segmented assembly.`]]},{title:`Occlusion & mandibular movement`,source:[`Occlusal contact and mandibular movement`,`https://www.ncbi.nlm.nih.gov/books/NBK570625/`],sections:[[`Static and dynamic relationships`,`Study contacts in closure separately from contacts during protrusive and lateral movements. A static mesh cannot establish dynamic guidance.`],[`Supporting cusps`,`Maxillary palatal and mandibular buccal cusps are commonly described as supporting cusps in typical intercuspation.`],[`Articular movement`,`Mandibular opening involves rotation and translation of the joint complex. Bilateral joints, muscles, and dental contacts interact.`]]},{title:`Periodontal and peri-implant learning`,source:[`American Academy of Periodontology: teaching animations`,`https://www.perio.org/periodontal-education/3deducationalanimations/`],sections:[[`Tooth support`,`Explore cementum, periodontal ligament, and alveolar bone in the tooth-section view before comparing the peri-implant interface.`],[`Further visual learning`,`The AAP provides separate teaching animations for peri-implant tissues, probing, gingival margin position, attachment levels, and furcation involvement.`]]},{title:`Dental caries & pulpal pathology`,source:[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`],sections:[[`The caries sequence`,`Untreated caries advances through enamel into dentin and toward the pulp. Pulpal inflammation can progress to necrosis, and from there to periapical change. This is the typical teaching sequence, not a diagnosis of any lesion.`],[`Reversible and irreversible pulpitis`,`In teaching descriptions, discomfort that fades quickly after the stimulus is removed suggests reversible inflammation, while pain that lingers suggests irreversible change. Only clinical testing can separate them in a patient.`],[`What the meshes can and cannot show`,`The meshes in this atlas show external tooth form only. They contain no segmented caries, pulp chambers, or periapical lesions, so no pathological diagnosis can be made from them.`]]},{title:`Periapical & periodontal lesions`,source:[`Oral cavity anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK545271/`],sections:[[`Endodontic origin`,`A periapical abscess, granuloma, or cyst follows pulpal necrosis and sits near the root apex. A draining sinus tract near the apex typically points to this origin, but confirmation needs clinical and radiographic correlation.`],[`Periodontal origin`,`A periodontal abscess drains through the gingival sulcus or pocket rather than near the apex, and the tooth usually remains vital. Attachment loss and pocket depth are not represented in this model.`],[`Why the distinction matters`,`Endodontic and periodontal lesions need different treatment, so students compare apex versus sulcus drainage, vitality, and probing. Static surface geometry cannot establish either diagnosis.`]]},{title:`Oral mucosal lesions & referral red flags`,source:[`Oral cavity anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK545271/`],sections:[[`Red flags that need prompt assessment`,`Red or mixed red-white patches that do not rub off, ulcers persisting beyond two weeks, and unexplained lumps or numbness need prompt specialist assessment. These are referral triggers, not diagnoses.`],[`Common benign findings`,`Linea alba along the bite line, Fordyce spots, and physiologic pigmentation are common benign findings students learn to separate from red-flag lesions. Uncertainty always favors referral over reassurance.`],[`Limits of this atlas`,`This atlas shows anatomy, not mucosal pathology. No lesion here can be assessed from these meshes, and nothing in this reference replaces clinical examination.`]]},{title:`Caries diagnosis & treatment selection`,source:[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`],sections:[[`From lesion depth to treatment choice`,`Non-cavitated enamel lesions remineralize with fluoride; cavitated enamel and outer-dentin lesions take direct restorations; deep lesions over vital pulps invite selective removal with indirect pulp capping; irreversible pulpitis or necrosis points to endodontic treatment or extraction. This is a teaching framework, not a treatment plan for any tooth.`],[`What guides the decision`,`Lesion activity, cavitation, radiographic depth on bitewings, and pulpal diagnosis — provoked short pain versus lingering or spontaneous pain, plus vitality testing — separate restoration from endodontics. None of these are available in this atlas, so students correlate concepts here and diagnose only in clinic.`],[`Limits of this atlas`,`The meshes show external tooth form with no caries depth and no pulp status. No treatment decision can be derived from them.`]]},{title:`Direct restorations: amalgam, composite & glass ionomer`,source:[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`],sections:[[`Resin composite`,`Tooth-colored and adhesively bonded, composite suits anterior aesthetics and posterior load when rubber-dam isolation is achievable. Polymerization shrinkage stresses the bond, so incremental placement of about 2 mm per layer is part of the teaching concept.`],[`Amalgam and glass ionomer`,`Amalgam remains durable under heavy posterior load where aesthetics matter less. Glass ionomer sets by acid-base reaction, adheres chemically, and releases fluoride while tolerating moisture — but it is weaker, so it serves interim, cervical, and pediatric uses.`],[`Cavity design concepts`,`Modern teaching favors minimal intervention and adhesive retention over historical extension for prevention. Study the crown contours of each tooth in the inspector to see which features a restoration would need to reproduce.`]]},{title:`Root canal treatment steps`,source:[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`],sections:[[`Access and isolation`,`Treatment starts with rubber-dam isolation and straight-line access to the pulp chamber. The teaching sequence is access, working-length determination with an apex locator confirmed radiographically, then cleaning and shaping with sodium hypochlorite irrigation.`],[`Obturation and seal`,`Shaped canals are obturated with gutta-percha and sealer after smear-layer management. The coronal seal matters as much as the apical one, because leakage from above can undo clean work below. Materials handling needs supervised clinical training.`],[`What the atlas shows`,`The canal explorer presents conceptual Vertucci patterns, not patient canals. The published scan pulps show the coronal and middle canal only and stop short of the apical constriction, so no working length can be measured here.`]]},{title:`Post-endodontic restoration & crowns`,source:[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`],sections:[[`Why cuspal coverage`,`Endodontically treated posterior teeth lose structural integrity and face heavy masticatory load, so full crowns or onlays provide cuspal coverage against fracture. The choice between direct restoration and coverage is a clinical judgment, not a mesh reading.`],[`Posts, cores, and the ferrule`,`When little coronal tooth remains, a post retains the core buildup but does not reinforce the root. Teaching descriptions ask for roughly 2 mm of circumferential ferrule — sound tooth above the margin — to resist fracture.`],[`Study approach`,`Compare premolar and molar crown contours in the inspector to see what a crown must reproduce. Planning concepts here need supervised clinical training before they guide any case.`]]},{title:`Third molars, impaction & extraction concepts`,source:[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`],sections:[[`Winter's angulation`,`Mesioangular, distoangular, vertical, and horizontal describe the third molar's long axis against the second molar. Mesioangular is the commonest mandibular impaction; horizontal and distoangular usually section into pieces. Try each position in the simulator.`],[`Depth and ramus space`,`Pell and Gregory positions A, B, and C gauge depth against the second molar's occlusal plane and cervical line, while classes I, II, and III gauge available ramus space. Deeper crown plus tighter space means harder surgery.`],[`Nerves and indications`,`Lower third-molar roots relate to the inferior alveolar nerve and upper ones to the sinus, so proximity decides imaging and technique. Recurrent pericoronitis, caries, cystic change, or damage to the second molar drive the extraction decision — made clinically and radiographically, never from these meshes.`]]},{title:`Reading bitewing radiographs`,source:[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`],sections:[[`What a bitewing shows`,`Crowns of upper and lower posterior teeth with crestal bone in one view. Enamel reads the most radiopaque, dentin less so, and the pulp chamber reads dark. Study the labeled diagram before answering from any real film.`],[`Caries depth language`,`E1 and E2 stay in enamel, D1 to D3 cross into outer, middle, and inner-third dentin — the same ladder the caries simulator walks. Radiographs underestimate depth as usually taught, so the clinical picture rules.`],[`Limits of the shadow`,`A bitewing is a 2D shadow with overlap and cervical burnout that mimic lesions. Proximal caries hides until substantial demineralization, so every reading needs clinical correlation rather than film alone.`]]}],Du=`#e2a7ad`,Ou=`#e6dcc9`,ku=`#cf9aa2`,Au=`#a9bfb6`,ju=`#f5f0df`,Mu=`#e8c985`,Nu=`#4a6172`,Pu=[{id:`initiation`,name:`Initiation`,when:`Weeks 6 to 7 in utero`,summary:`The oral ectoderm thickens into the primary epithelial band, which divides into the vestibular lamina, splitting to form the oral vestibule, and the dental lamina, which will produce the teeth.`,detail:`Ten swellings appear along the dental lamina in each arch, one for each primary tooth. The lamina is ectoderm; the tissue it grows into is ectomesenchyme, whose cells migrated in from the neural crest. Almost every signal that shapes a tooth passes between those two tissues, in both directions.`,origin:`Oral ectoderm and neural crest derived ectomesenchyme`},{id:`bud`,name:`Bud stage`,when:`Week 8`,summary:`Each swelling grows into a rounded epithelial bud that pushes into the condensing ectomesenchyme beneath it.`,detail:`The bud is still a simple ball of cells with no internal organization, and the ectomesenchyme around it has begun to condense. This is the point at which the number of teeth is effectively set.`,origin:`Dental lamina epithelium`},{id:`cap`,name:`Cap stage`,when:`Weeks 9 to 10`,summary:`The deep surface of the bud folds inward, so the epithelium sits over the ectomesenchyme like a cap. The three parts of the tooth germ become distinct.`,detail:`The cap is the enamel organ, which will make enamel. The ectomesenchyme it encloses is the dental papilla, which becomes dentin and pulp. The condensed tissue around both is the dental follicle, which becomes cementum, periodontal ligament, and alveolar bone. A cluster of non-dividing cells called the enamel knot appears at the centre of the cap and directs where the cusps will form.`,origin:`Enamel organ, dental papilla, and dental follicle`},{id:`bell`,name:`Bell stage`,when:`Weeks 11 to 12`,summary:`The enamel organ deepens into a bell and separates into four layers. Crown shape and cell identity are both settled here.`,detail:`From the outside in the layers are the outer enamel epithelium, the stellate reticulum, the stratum intermedium, and the inner enamel epithelium. Morphodifferentiation gives the crown its final outline, and histodifferentiation commits the cells: inner enamel epithelium to ameloblasts, and the outer cells of the dental papilla to odontoblasts. The dental lamina breaks up, but a successional lamina persists lingual to each primary germ and later produces its permanent successor.`,origin:`Four layered enamel organ, plus the successional lamina`},{id:`apposition`,name:`Apposition`,when:`From week 14 in utero, primary teeth`,summary:`Hard tissue is laid down. Odontoblasts secrete dentin first, and only then do the ameloblasts opposite them secrete enamel.`,detail:`The order matters: dentin induces enamel formation, and the enamel in turn keeps the odontoblasts working, which is reciprocal induction. Amelogenesis runs in two phases, a secretory phase that lays down the full thickness of partly mineralized matrix and a maturation phase that removes protein and water and brings the mineral content to roughly 96 percent. Ameloblasts are lost when the tooth erupts, so enamel has no cells in it and cannot be repaired biologically. Odontoblasts survive at the edge of the pulp and keep making dentin for life.`,origin:`Ameloblasts from ectoderm; odontoblasts from ectomesenchyme`},{id:`root`,name:`Root formation`,when:`After the crown is complete`,summary:`The two enamel epithelia meet at the cervical loop and grow down as Hertwig's epithelial root sheath, which maps out the shape and number of the roots.`,detail:`The root sheath induces the neighboring papilla cells to become odontoblasts and lay down root dentin, then breaks up into the epithelial cell rests of Malassez, which stay in the periodontal ligament for life and can give rise to radicular cysts. Where the sheath folds inward and meets across the middle, it divides the root into two or three. Cells of the dental follicle then reach the new root surface and form cementum, ligament fibers, and the bone of the socket.`,origin:`Hertwig's epithelial root sheath and the dental follicle`},{id:`eruption`,name:`Eruption`,when:`From 6 months of age`,summary:`The tooth moves axially into the mouth. Roughly two thirds of the root is formed when the crown first appears, and the root finishes afterwards.`,detail:`The pre-eruptive phase is movement of the germ within the growing jaw. The eruptive phase carries the tooth through bone and mucosa: the follicle recruits osteoclasts to open a path above it and osteoblasts to fill in behind. As the tooth emerges, the reduced enamel epithelium fuses with the oral epithelium to form the junctional epithelium of the attachment. The functional phase continues for life, with slow compensation for occlusal wear and for the loss of an opposing tooth.`,origin:`Dental follicle and reduced enamel epithelium`}],Fu=[[`Enamel`,`Ectoderm`,`Ameloblasts, from the inner enamel epithelium. Lost at eruption, so enamel cannot be biologically repaired.`],[`Dentin`,`Ectomesenchyme`,`Odontoblasts, from the outer cells of the dental papilla. They survive at the pulp border and keep depositing dentin for life.`],[`Pulp`,`Ectomesenchyme`,`The remaining dental papilla.`],[`Cementum`,`Ectomesenchyme`,`Cementoblasts, from the dental follicle.`],[`Periodontal ligament`,`Ectomesenchyme`,`Fibroblasts, from the dental follicle.`],[`Alveolar bone`,`Ectomesenchyme`,`Osteoblasts, from the dental follicle.`]],Iu=[{dentition:`Primary`,rows:[[`Central incisors`,`14 weeks in utero`,`6 to 12 months`,`1.5 to 2 years`,`6 to 7 years`],[`Lateral incisors`,`16 weeks in utero`,`9 to 16 months`,`1.5 to 2 years`,`7 to 8 years`],[`Canines`,`17 weeks in utero`,`16 to 23 months`,`2.5 to 3.25 years`,`9 to 12 years`],[`First molars`,`15.5 weeks in utero`,`13 to 19 months`,`2.5 years`,`9 to 11 years`],[`Second molars`,`18 weeks in utero`,`23 to 33 months`,`3 years`,`10 to 12 years`]],columns:[`Tooth`,`Hard tissue begins`,`Eruption`,`Root complete`,`Shedding`]},{dentition:`Permanent`,rows:[[`First molars`,`At birth`,`6 to 7 years`,`9 to 10 years`,`Not shed`],[`Central incisors`,`3 to 4 months`,`6 to 8 years`,`9 to 10 years`,`Not shed`],[`Lateral incisors`,`3 to 12 months`,`7 to 9 years`,`10 to 11 years`,`Not shed`],[`Canines`,`4 to 5 months`,`9 to 12 years`,`12 to 15 years`,`Not shed`],[`First premolars`,`1.5 to 2 years`,`10 to 11 years`,`12 to 14 years`,`Not shed`],[`Second premolars`,`2 to 2.5 years`,`10 to 12 years`,`13 to 15 years`,`Not shed`],[`Second molars`,`2.5 to 3 years`,`11 to 13 years`,`14 to 16 years`,`Not shed`],[`Third molars`,`7 to 10 years`,`17 to 25 years`,`18 to 25 years`,`Not shed`]],columns:[`Tooth`,`Hard tissue begins`,`Eruption`,`Root complete`,`Shedding`]}],Lu={initiation:[[`Hypodontia and anodontia`,`Too few tooth germs form. Third molars, second premolars, and upper lateral incisors are the teeth most often missing.`],[`Supernumerary teeth`,`An extra germ forms. A mesiodens between the upper central incisors is the commonest, and it can block their eruption.`]],bud:[[`Microdontia and macrodontia`,`The germ is smaller or larger than usual. Generalized microdontia is rare; a single small upper lateral incisor is common.`]],cap:[[`Gemination`,`One germ tries to divide, giving one root and a wide or notched crown. The tooth count is normal.`],[`Fusion`,`Two adjacent germs join. The tooth count is one short.`],[`Dens invaginatus`,`The enamel organ folds into the papilla, leaving a deep channel that runs from the crown toward the pulp and often causes early pulp necrosis in a tooth that has never been carious.`]],bell:[[`Amelogenesis imperfecta`,`Inherited failure of the ameloblasts. Enamel may be thin, soft, or discolored, in a pattern that follows every tooth in both dentitions.`],[`Dentinogenesis imperfecta`,`Inherited failure of the odontoblasts. The teeth look opalescent, the enamel shears off unsupported dentin, and the pulp chambers obliterate.`],[`Peg lateral and taurodontism`,`Crown shape is set at this stage, so disturbances here change the form of the tooth rather than its structure.`]],apposition:[[`Enamel hypoplasia`,`Matrix is laid down short. A febrile illness, nutritional deficiency, or trauma leaves a band at the height the crown had reached at that moment, which makes enamel a record of when the disturbance happened.`],[`Turner tooth`,`Hypoplasia of one permanent tooth caused by infection or injury of the primary tooth above it.`],[`Molar incisor hypomineralization`,`Demarcated opacities and post-eruptive breakdown of the first permanent molars, often with the incisors involved. The affected enamel is poorly mineralized rather than thin.`],[`Fluorosis`,`Excess fluoride during maturation leaves porous, hypomineralized enamel, from faint white flecking to brown staining and pitting.`]],root:[[`Dilaceration`,`A sharp bend in the root, usually after the developing tooth is displaced by trauma to its predecessor.`],[`Accessory and lateral canals`,`Gaps in the root sheath leave channels between pulp and ligament, which is one route by which a necrotic pulp produces a lateral lesion.`],[`Concrescence and hypercementosis`,`Cementum from the follicle is laid down excessively, joining two roots or thickening one.`]],eruption:[[`Natal and neonatal teeth`,`A tooth present at birth or in the first month, most often a lower primary incisor. It is usually the normal tooth erupted early, not an extra one.`],[`Ectopic eruption and impaction`,`The tooth erupts along the wrong path or not at all. Upper canines and lower third molars are the ones most often affected.`],[`Ankylosis`,`The root fuses to the bone and the tooth stops moving while its neighbours continue, so it appears to submerge.`],[`Eruption cyst and eruption haematoma`,`A fluid or blood filled swelling over an erupting crown. Most resolve when the tooth comes through.`]]},Ru=[[`Embryology, teeth`,`https://www.ncbi.nlm.nih.gov/books/NBK576393/`],[`Histology, tooth`,`https://www.ncbi.nlm.nih.gov/books/NBK576380/`],[`Tooth eruption`,`https://www.ncbi.nlm.nih.gov/books/NBK574533/`],[`Developmental disturbances of the teeth`,`https://www.ncbi.nlm.nih.gov/books/NBK563262/`]];function zu(e=`cap`){let t=Pu.find(t=>t.id===e)||Pu[2],n=(e,t,n,r=`start`)=>`<text x="${e}" y="${t}" text-anchor="${r}">${n}</text>`,r=e=>`<path d="${e}" fill="none" stroke="#94a7b4" stroke-width="1"/>`,i={initiation:`
      <path d="M70 96h480v34H70Z" fill="${Du}"/>
      <path d="M262 130q0 44 20 58 20-14 20-58Z" fill="${Du}"/>
      <path d="M318 130q0 30 16 40 16-10 16-40Z" fill="${Du}"/>
      ${r(`M282 176v40h-90`)} ${r(`M334 170v70h130`)} ${r(`M300 104h-108`)}
      <g fill="${Nu}" font-size="13">
        ${n(186,220,`Dental lamina`,`end`)}
        ${n(470,244,`Vestibular lamina`)}
        ${n(186,108,`Oral epithelium`,`end`)}
      </g>`,bud:`
      <path d="M70 96h480v34H70Z" fill="${Du}"/>
      <path d="M292 130h36v46h-36Z" fill="${Du}"/>
      <ellipse cx="310" cy="212" rx="44" ry="38" fill="${Du}"/>
      <ellipse cx="310" cy="248" rx="76" ry="58" fill="none" stroke="${ku}" stroke-width="3" stroke-dasharray="6 5"/>
      ${r(`M354 206h110`)} ${r(`M310 306v34h130`)}
      <g fill="${Nu}" font-size="13">
        ${n(470,210,`Tooth bud`)}
        ${n(440,344,`Condensing ectomesenchyme`)}
      </g>`,cap:`
      <path d="M70 96h480v34H70Z" fill="${Du}"/>
      <path d="M296 130h28v40h-28Z" fill="${Du}"/>
      <path d="M234 262q-8-96 76-96t76 96l-20 2q-4-78-56-78t-56 78Z" fill="${Du}"/>
      <path d="M254 264q-4-78 56-78t56 78q-56-26-112 0Z" fill="${ku}"/>
      <ellipse cx="310" cy="176" rx="14" ry="9" fill="#b9646f"/>
      <path d="M214 286q0-124 96-124t96 124" fill="none" stroke="${Au}" stroke-width="5" stroke-dasharray="8 6"/>
      ${r(`M240 200h-56`)} ${r(`M310 240v54h-126`)} ${r(`M406 232h58`)} ${r(`M324 176h140`)}
      <g fill="${Nu}" font-size="13">
        ${n(178,204,`Enamel organ`,`end`)}
        ${n(178,298,`Dental papilla`,`end`)}
        ${n(470,236,`Dental follicle`)}
        ${n(470,180,`Enamel knot`)}
      </g>`,bell:`
      <path d="M70 96h480v34H70Z" fill="${Du}"/>
      <path d="M330 130h20v28h-20Z" fill="${Du}" opacity=".55"/>
      <path d="M212 320q-6-160 98-160t98 160l-18 1q-4-142-80-142t-80 142Z" fill="#efc9cd"/>
      <path d="M228 318q-4-142 82-142t82 142l-14 1q-4-126-68-126t-68 126Z" fill="#dcb0b7"/>
      <path d="M242 316q-4-126 68-126t68 126l-11 1q-4-112-57-112t-57 112Z" fill="#c98f99"/>
      <path d="M253 317q-4-112 57-112t57 112q-57-30-114 0Z" fill="${ku}"/>
      <path d="M196 342q0-196 114-196t114 196" fill="none" stroke="${Au}" stroke-width="5" stroke-dasharray="8 6"/>
      ${r(`M214 232h-30`)} ${r(`M232 258h-48`)} ${r(`M246 284h-62`)} ${r(`M262 306h-78`)}
      ${r(`M404 250h60`)} ${r(`M340 152h124`)} ${r(`M310 300v46h154`)}
      <g fill="${Nu}" font-size="12.5">
        ${n(178,236,`Outer enamel epithelium`,`end`)}
        ${n(178,262,`Stellate reticulum`,`end`)}
        ${n(178,288,`Stratum intermedium`,`end`)}
        ${n(178,310,`Inner enamel epithelium`,`end`)}
        ${n(470,254,`Dental follicle`)}
        ${n(470,156,`Successional lamina`)}
        ${n(470,350,`Dental papilla`)}
      </g>`,apposition:`
      <path d="M70 96h480v34H70Z" fill="${Du}" opacity=".5"/>
      <path d="M212 320q-6-160 98-160t98 160l-18 1q-4-142-80-142t-80 142Z" fill="#efc9cd"/>
      <path d="M240 316q-4-128 70-128t70 128l-12 1q-4-114-58-114t-58 114Z" fill="#dcb0b7"/>
      <path d="M252 306q-4-108 58-108t58 108l-16 2q-3-92-42-92t-42 92Z" fill="${ju}" stroke="#d9d2be" stroke-width="1.2"/>
      <path d="M268 308q-3-92 42-92t42 92l-15 3q-3-76-27-76t-27 76Z" fill="${Mu}"/>
      <path d="M283 311q-3-76 27-76t27 76q-27-16-54 0Z" fill="${ku}"/>
      ${r(`M258 214h-74`)} ${r(`M276 236h-92`)} ${r(`M310 296v52h-126`)}
      ${r(`M366 216h98`)} ${r(`M352 258h112`)}
      <g fill="${Nu}" font-size="12.5">
        ${n(178,218,`Ameloblasts, enamel`,`end`)}
        ${n(178,240,`Odontoblasts, dentin`,`end`)}
        ${n(178,352,`Pulp, from the papilla`,`end`)}
        ${n(470,220,`Starts at the cusp tip`)}
        ${n(470,262,`Dentin forms first`)}
      </g>`,root:`
      <path d="M70 96h480v30H70Z" fill="${Du}" opacity=".4"/>
      <path d="M244 258q-4-116 66-116t66 116l-18 2q-3-96-48-96t-48 96Z" fill="${ju}" stroke="#d9d2be" stroke-width="1.2"/>
      <path d="M262 260q-3-96 48-96t48 96l4 44q-52-22-104 0Z" fill="${Mu}"/>
      <path d="M288 260q-3-70 22-70t22 70l3 48q-25-12-50 0Z" fill="${ku}"/>
      <path d="M266 304q6 62 20 96M358 304q-6 62-20 96" fill="none" stroke="${Du}" stroke-width="11" stroke-linecap="round"/>
      <circle cx="284" cy="378" r="5" fill="${Du}"/><circle cx="342" cy="374" r="5" fill="${Du}"/>
      <path d="M240 300q4 74 24 108M384 300q-4 74-24 108" fill="none" stroke="${Au}" stroke-width="5" stroke-dasharray="8 6"/>
      ${r(`M270 330h-86`)} ${r(`M352 356h112`)} ${r(`M372 392h92`)}
      <g fill="${Nu}" font-size="12.5">
        ${n(178,334,`Hertwig's root sheath`,`end`)}
        ${n(470,360,`Rests of Malassez`)}
        ${n(470,396,`Dental follicle`)}
      </g>`,eruption:`
      <path d="M70 96h214v30H70ZM336 96h214v30H336Z" fill="${Du}"/>
      <path d="M284 96q26 22 52 0l-6 44q-20 12-40 0Z" fill="#c98f99"/>
      <path d="M256 214q-4-96 54-96t54 96l-14 2q-3-78-40-78t-40 78Z" fill="${ju}" stroke="#d9d2be" stroke-width="1.2"/>
      <path d="M270 216q-3-78 40-78t40 78l4 40q-44-18-88 0Z" fill="${Mu}"/>
      <path d="M292 216q-3-56 18-56t18 56l3 42q-21-10-42 0Z" fill="${ku}"/>
      <path d="M310 300v-160" fill="none" stroke="#7f97a6" stroke-width="2" stroke-dasharray="7 6"/>
      <path d="m310 128-11 20h22Z" fill="#7f97a6"/>
      <path d="M232 250q4 60 22 96M388 250q-4 60-22 96" fill="none" stroke="${Au}" stroke-width="5" stroke-dasharray="8 6"/>
      ${r(`M330 118h134`)} ${r(`M256 190h-72`)} ${r(`M370 300h94`)}
      <g fill="${Nu}" font-size="12.5">
        ${n(470,122,`Junctional epithelium`)}
        ${n(178,194,`Root two thirds formed`,`end`)}
        ${n(470,304,`Eruption pathway`)}
      </g>`};return`<svg class="germ-diagram" viewBox="0 0 620 420" role="img" aria-label="Schematic section of a developing tooth at the ${t.name.toLowerCase()}. Not to scale.">
    <rect x="70" y="126" width="480" height="256" fill="${Ou}" opacity=".5"/>
    ${i[t.id]}
    <text x="310" y="410" text-anchor="middle" fill="#8295a1" font-size="10">Schematic teaching diagram · ${t.name} · Not to scale</text>
  </svg>`}var Bu=[[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`]],Vu=[{id:`sound`,name:`Sound tooth`,cue:`Healthy`,symptom:`No pain. Nothing to see on the surface.`,diagnosis:`No caries. Enamel intact, dentin and pulp protected.`,treatment:`Prevention only: fluoride-mediated remineralization, biofilm control, and periodic review. Nothing to excavate.`,lesion:null,prep:null,restorable:!1,pulpInvolved:!1},{id:`enamel`,name:`Enamel caries`,cue:`Watch or fill`,symptom:`Usually asymptomatic. A chalky white-spot lesion may mark subsurface demineralization; sensitivity to sweets is possible.`,diagnosis:`Demineralization confined to enamel, not yet cavitated into dentin — a potentially reversible lesion.`,treatment:`Non-cavitated lesions remineralize with fluoride; once the surface cavitates, a minimal direct restoration replaces lost form.`,lesion:{core:`<path d="M193 116Q200 112 207 116L203 130Q200 132 197 130Z" fill="#ffffff" opacity=".95" stroke="#b9ac8d" stroke-width="1"/>`,white:!0},prep:`M188 106H212V124Q212 134 200 134Q188 134 188 124Z`,restorable:!0,pulpInvolved:!1},{id:`dentin`,name:`Dentin caries`,cue:`Fill`,symptom:`Provoked sensitivity to cold or sweets that fades within seconds; food impaction may ache on chewing.`,diagnosis:`Caries has crossed the dentinoenamel junction (DEJ) into dentin, with normal pulp responses — no irreversible pulpitis signs.`,treatment:`Selective excavation to firm dentin, then a bonded direct restoration, usually resin composite.`,lesion:{core:`<path d="M190 112Q200 106 210 112L226 164Q200 176 174 164Z" fill="#5d3a1a" opacity=".92"/>`,haloD:`M190 112Q200 106 210 112L226 164Q200 176 174 164Z`,cx:200,cy:145},prep:`M184 104H216V156Q216 172 200 172Q184 172 184 156Z`,restorable:!0,pulpInvolved:!1},{id:`deep`,name:`Deep caries near pulp`,cue:`Liner or RCT`,symptom:`Exaggerated thermal response; cold may linger briefly. No spontaneous nocturnal pain.`,diagnosis:`Lesion into the inner third of dentin with a thin dentin bridge over the pulp. Vitality and the absence of spontaneous pain must be confirmed clinically.`,treatment:`Selective removal with an indirect pulp cap — a calcium silicate or calcium hydroxide liner stimulating reparative dentin — plus an adhesive restoration. Irreversible signs redirect to endodontic treatment.`,lesion:{core:`<path d="M188 110Q200 104 212 110L230 184Q200 198 170 184Z" fill="#5d3a1a" opacity=".92"/>`,haloD:`M188 110Q200 104 212 110L230 184Q200 198 170 184Z`,cx:200,cy:150},prep:`M182 102H218V180Q218 196 200 196Q182 196 182 180Z`,restorable:!0,pulpInvolved:!1},{id:`pulp`,name:`Pulp exposure`,cue:`Needs RCT`,symptom:`Spontaneous pain, often nocturnal; thermal pain lingering well beyond the stimulus.`,diagnosis:`Carious pulp exposure with irreversible pulpitis until proven otherwise; periapical change may follow.`,treatment:`Endodontic treatment or extraction — a cariously exposed pulp cannot be restored over.`,lesion:{core:`<path id="pulp-exposure" d="M188 110Q200 104 212 110L228 190Q214 206 200 208Q186 206 172 190Z" fill="#5d3a1a" opacity=".92"/>`,haloD:`M188 110Q200 104 212 110L228 190Q214 206 200 208Q186 206 172 190Z`,cx:200,cy:160,extra:`<circle cx="192" cy="214" r="4" fill="#d94f5c" opacity=".7"/><circle cx="208" cy="220" r="3" fill="#d94f5c" opacity=".7"/>`},prep:null,restorable:!1,pulpInvolved:!0}],Hu=[{name:`Isolation`,detail:`Rubber-dam isolation seals the operating field from saliva and protects the airway. Adhesive dentistry fails in moisture, so isolation decides bond success.`},{name:`Excavation`,detail:`Selective excavation removes soft, infected dentin while preserving firm, remineralizable affected dentin. The preparation ends in solid tooth structure, not in stain alone.`},{name:`Etch & bond`,detail:`Phosphoric-acid etching opens enamel prisms and dentinal tubules; the dentin bonding agent infiltrates and cures into a hybrid layer. The blue tint marks conditioned walls.`},{name:`Incremental placement`,detail:`Resin composite goes in as increments of about 2 mm: polymerization shrinkage stress rises with bulk, so each layer adapts to the walls and cures before the next.`},{name:`Photopolymerization`,detail:`The curing light drives photopolymerization of each increment. Under-cured composite fails early, so irradiance, exposure time, and tip distance all matter.`},{name:`Finishing & polishing`,detail:`Occlusal adjustment with articulating paper removes premature contacts, then the surface is finished and polished. The restoration must share load, never carry it alone.`}],Uu=`<path d="M118 96Q112 62 200 62Q288 62 282 96L270 244Q268 276 200 276Q132 276 130 244Z" fill="#e8c985"/>
<path d="M118 96Q112 62 200 62Q288 62 282 96L272 132Q236 116 200 132Q164 116 128 132Z" fill="#f5f0df" stroke="#d5cfc1" stroke-width="1.5"/>
<path d="M128 132Q200 114 272 132" fill="none" stroke="#a08c5a" stroke-width="1.2" stroke-dasharray="4 3"/>
__PULP__
<g font-family="DM Sans, sans-serif" font-size="12" fill="#506a7c"><path d="M118 86H70" stroke="#8295a1" stroke-width="1"/><text x="66" y="90" text-anchor="end">Enamel</text><path d="M126 182H70" stroke="#8295a1" stroke-width="1"/><text x="66" y="186" text-anchor="end">Dentin</text><path d="M226 226H330" stroke="#8295a1" stroke-width="1"/><text x="334" y="230">Pulp</text><text x="334" y="142" font-size="10">DEJ</text></g>`,Wu=`<path d="M178 196Q200 182 222 196L217 248Q200 258 183 248Z" fill="#ce626b"/>`,Gu=`<path d="M178 196Q200 182 222 196L217 248Q200 258 183 248Z" fill="#d94f5c"/>`,Ku=`<rect x="96" y="40" width="208" height="150" rx="18" fill="none" stroke="#3f7fbf" stroke-width="2" stroke-dasharray="7 5"/><text x="304" y="56" font-size="11" fill="#3f7fbf">Rubber dam</text>`,qu=`<polygon points="158,0 242,0 228,98 172,98" fill="#9fd0ff" opacity=".45"/><path d="M200 0V96M180 0L188 96M220 0L212 96" stroke="#5b9bd5" stroke-width="1.5" opacity=".8"/><text x="200" y="16" text-anchor="middle" font-size="11" fill="#2f6db3">Curing light</text>`;function Ju(e,t=0){let n=Vu.find(t=>t.id===e)||Vu[0],r=Math.max(0,Math.min(t,Hu.length-1)),i=``,a=``;if(!n.restorable||r===0){if(n.lesion){let e=n.lesion.haloD?`<g transform="translate(${n.lesion.cx},${n.lesion.cy}) scale(1.45) translate(${-n.lesion.cx},${-n.lesion.cy})" opacity=".35"><path d="${n.lesion.haloD}" fill="#8a5a2b"/></g>`:``;i+=`${e}${n.lesion.core}${n.lesion.extra||``}`,a=n.lesion.white?`<text x="200" y="306" text-anchor="middle" font-size="12" fill="#506a7c">White-spot demineralization — reversible with fluoride</text>`:`<text x="200" y="306" text-anchor="middle" font-size="12" fill="#5d3a1a">Caries lesion — ${n.name.toLowerCase()}</text>`}else a=`<text x="200" y="306" text-anchor="middle" font-size="12" fill="#506a7c">Sound tooth — nothing to restore</text>`;n.restorable&&r===0&&(i+=Ku)}else{let e=n.prep;i+=`<path d="${e}" fill="#fffdf4" stroke="#8a6d3b" stroke-width="2"/>`,n.id===`deep`&&r>=2&&(i+=`<path d="M185 176H215V186Q215 194 200 194Q185 194 185 186Z" fill="#dfe9f5" stroke="#9db4d0" stroke-width="1"/>`),r===2?(i+=`<path d="${e}" fill="#7fb3d5" opacity=".55" stroke="none"/>`,a=`<text x="200" y="306" text-anchor="middle" font-size="12" fill="#2f6db3">Etched walls ready for adhesive</text>`):r>=3?(i+=`<path d="${e}" fill="${r===4?`#f7efda`:`#f2e7c8`}" stroke="#8a6d3b" stroke-width="2"/><path d="M186 ${r===5?120:140}H214" stroke="#cbb87f" stroke-width="1.5"/>`,r===4?(i+=qu,a=`<text x="200" y="306" text-anchor="middle" font-size="12" fill="#2f6db3">Photopolymerization of each increment</text>`):r===5?(i+=`<path d="M184 104Q200 98 216 104" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/><path d="M188 112L196 108M212 112L204 108" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>`,a=`<text x="200" y="306" text-anchor="middle" font-size="12" fill="#506a7c">Finished restoration — occlusion checked</text>`):a=`<text x="200" y="306" text-anchor="middle" font-size="12" fill="#8a6d3b">Incremental placement — 2 mm layers</text>`):a=`<text x="200" y="306" text-anchor="middle" font-size="12" fill="#8a6d3b">Selective excavation — affected dentin preserved</text>`}return`<svg class="tooth-section" viewBox="0 0 400 320" role="img" aria-label="Caries simulator: ${n.name}, filling step ${r+1} of ${Hu.length}. Schematic occlusal section, not to scale.">${Uu.replace(`__PULP__`,n.pulpInvolved?Gu:Wu)}${i}${a}
<text x="200" y="318" text-anchor="middle" fill="#8295a1" font-size="9">Schematic occlusal section · Not to scale</text></svg>`}var Yu={enamel:{center:[0,.007,0],radii:[7e-4,5e-4,65e-5],color:16777215,opacity:.95,halo:null},dentin:{center:[0,.0066,0],radii:[.0011,8e-4,.001],color:6109722,opacity:1,halo:{grow:1.5,color:9067051,opacity:.35}},deep:{center:[0,.0065,0],radii:[.0014,.001,.0013],color:6109722,opacity:1,halo:{grow:1.5,color:9067051,opacity:.35}},pulp:{center:[0,.006,0],radii:[.0015,.0015,.0014],color:6109722,opacity:1,halo:{grow:1.5,color:9067051,opacity:.35}}};function Xu(e){let t=Yu[e];return t?{center:[...t.center],radii:[...t.radii],tip:t.center[1]-t.radii[1],color:t.color,opacity:t.opacity,halo:t.halo?{...t.halo}:null,glow:e===`pulp`}:null}var Zu={enamel:{center:[0,.0067,0],size:[.0011,.0013,.001]},dentin:{center:[0,.0061,0],size:[.0017,.0023,.0015]},deep:{center:[0,.0063,0],size:[.0017,.0022,.0015]}};function Qu(e,t=0){let n=Zu[e];if(!n)return null;let r=Math.max(0,Math.min(t,5));return{step:r,box:{center:[...n.center],size:[...n.size]},liner:e===`deep`&&r>=2,shade:r>=4?16248794:15919048,light:r===4}}function $u(e,t=0){let n=new go;n.name=`caries-overlays`,n.userData={stageId:e,step:Math.max(0,Math.min(t,5))};let r=n.userData.step,i=Xu(e),a=Qu(e,r);if(!i||!a||r===0){if(i&&(!a||r===0)){let e=new Xn(new oc(1,24,18),new cc({color:i.color,roughness:1,transparent:i.opacity<1,opacity:i.opacity}));if(e.name=`caries-lesion`,e.position.set(...i.center),e.scale.set(...i.radii),n.add(e),i.halo){let e=new Xn(new oc(1,24,18),new cc({color:i.halo.color,roughness:1,transparent:!0,opacity:i.halo.opacity,depthWrite:!1}));e.name=`affected-halo`,e.position.set(...i.center),e.scale.set(i.radii[0]*i.halo.grow,i.radii[1]*i.halo.grow,i.radii[2]*i.halo.grow),n.add(e)}if(i.glow){let e=new Xn(new oc(9e-4,16,12),new cc({color:14241628,emissive:14241628,emissiveIntensity:.9,roughness:.4}));e.name=`pulp-glow`,e.position.set(0,.0053,0),n.add(e)}}return n}let[o,s,c]=a.box.center,[l,u,d]=a.box.size,f=r===2?8369109:r>=3?a.shade:16776692,p=new Xn(new $n(l,u,d),new cc({color:f,roughness:r===2?.3:.6,transparent:r===2,opacity:r===2?.75:1}));if(p.name=r>=3?`composite`:`cavity-prep`,p.position.set(o,s,c),n.add(p),r===1&&Xu(e)?.halo){let e=new Xn(new $n(l+4e-4,u+4e-4,d+4e-4),new cc({color:13212251,roughness:.8,transparent:!0,opacity:.22,depthWrite:!1}));e.name=`affected-preserved`,e.position.set(o,s,c),n.add(e)}if(a.liner){let e=new Xn(new $n(l*.85,4e-4,d*.85),new cc({color:14674421,roughness:.5}));e.name=`liner`,e.position.set(o,s-u/2+2e-4,c),n.add(e)}if(a.light){let e=new Xn(new xs(.004,.008,24,1,!0),new vn({color:10473727,transparent:!0,opacity:.35,side:2,depthWrite:!1}));e.name=`cure-beam`,e.position.set(o,s+.007,c),n.add(e);let t=new Nc(10473727,2,.05);t.name=`cure-light`,t.position.set(o,s+.004,c),n.add(t)}return n}function ed(e){return e.rotation.set(0,0,0),e}var td={position:[.01,.008,.038],target:[0,-.002,0]};function nd(e,{stageId:t,step:n=0,section:r=!0}){let i=new So({canvas:e,antialias:!0,alpha:!0});i.localClippingEnabled=!0,i.setPixelRatio(Math.min(window.devicePixelRatio||1,2));let a=new wo,o=new lr(35,1,5e-4,1);o.position.set(...td.position),o.lookAt(...td.target),a.add(new wc(16777215,9075302,1.1));let s=new Fc(16777215,1.6);s.position.set(.03,.02,.04),a.add(s);let c=ed(uu(16));du(c,r,0),c.add($u(t,n)),a.add(c);let l=()=>{let t=e.clientWidth||1,n=e.clientHeight||1;i.setSize(t,n,!1),o.aspect=t/n,o.updateProjectionMatrix()};l();let u=new ResizeObserver(l);u.observe(e);let d=0,f=0,p=0,m=0,h=!1,g=0,_=0,v=0,y=performance.now(),b=t=>{h=!0,g=t.clientX,_=t.clientY,e.setPointerCapture?.(t.pointerId)},x=e=>{h&&(d+=(e.clientX-g)*.008,f=Math.max(-.6,Math.min(.6,f+(e.clientY-_)*.008)),g=e.clientX,_=e.clientY)},S=()=>h=!1;e.addEventListener(`pointerdown`,b),e.addEventListener(`pointermove`,x),e.addEventListener(`pointerup`,S),e.addEventListener(`pointercancel`,S);let C=e=>{let t=Math.min(.05,(e-y)/1e3);y=e,h||(d+=t*.25),p+=(d-p)*.12,m+=(f-m)*.12,c.rotation.y=p,c.rotation.x=m,i.render(a,o),v=requestAnimationFrame(C)};return v=requestAnimationFrame(C),()=>{cancelAnimationFrame(v),u.disconnect(),e.removeEventListener(`pointerdown`,b),e.removeEventListener(`pointermove`,x),e.removeEventListener(`pointerup`,S),e.removeEventListener(`pointercancel`,S),a.traverse(e=>{e.geometry&&e.geometry.dispose();let t=Array.isArray(e.material)?e.material:e.material?[e.material]:[];for(let e of t)e.dispose()}),i.dispose(),i.forceContextLoss()}}var rd=[[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`]],id=[{id:`vertical`,name:`Vertical`,angle:0,cue:`Simplest`,meaning:`Long axis parallel to the second molar — the closest to normal eruption.`,management:`Watch, or straightforward extraction when indicated.`},{id:`mesioangular`,name:`Mesioangular`,angle:-32,cue:`Commonest`,meaning:`Crown tips mesially into the second molar — the commonest mandibular impaction pattern.`,management:`Extraction often needs distal bone removal and sectioning of the crown.`},{id:`distoangular`,name:`Distoangular`,angle:25,cue:`Awkward path`,meaning:`Crown tips distally into the ramus, so the withdrawal path fights the second molar.`,management:`Needs generous bone removal; operating time runs longer.`},{id:`horizontal`,name:`Horizontal`,angle:-80,cue:`Section it`,meaning:`Tooth lies on its side against the second molar roots — maximum contact, minimum path.`,management:`Almost always sectioned into pieces, with the closest inferior alveolar nerve watch.`}],ad=`<g>
<rect x="98" y="72" width="64" height="52" rx="10" fill="#f5f0df" stroke="#d5cfc1" stroke-width="1.5"/>
<rect x="106" y="104" width="48" height="20" fill="#e8c985"/>
<path d="M112 124L118 196Q130 200 132 190L136 124Z" fill="#e8c985" stroke="#c9a75f" stroke-width="1"/>
<path d="M144 124L148 190Q150 200 162 196L162 124Z" fill="#e8c985" stroke="#c9a75f" stroke-width="1"/>
<path d="M122 140L126 185M152 140L148 185" stroke="#ce626b" stroke-width="3"/>
<text x="130" y="60" text-anchor="middle" font-size="11" fill="#506a7c">Second molar</text>
<text x="130" y="215" text-anchor="middle" font-size="10" fill="#8295a1">reference</text>
</g>`;function od(e){let t=id.find(t=>t.id===e)||id[0];return`<svg class="tooth-section" viewBox="0 0 400 280" role="img" aria-label="Winter classification: ${t.name} impaction of a lower third molar. Schematic, not to scale.">
<path d="M20 124H380" stroke="#a08c5a" stroke-width="1.2" stroke-dasharray="5 4"/>
<text x="376" y="116" text-anchor="end" font-size="10" fill="#a08c5a">occlusal plane</text>
${ad}
<g transform="rotate(${t.angle} 268 150)">
<rect x="236" y="102" width="64" height="52" rx="10" fill="#f5f0df" stroke="#d5cfc1" stroke-width="1.5"/>
<rect x="244" y="134" width="48" height="20" fill="#e8c985"/>
<path d="M250 154L256 226Q268 230 270 220L274 154Z" fill="#e8c985" stroke="#c9a75f" stroke-width="1"/>
<path d="M282 154L286 220Q288 230 300 226L300 154Z" fill="#e8c985" stroke="#c9a75f" stroke-width="1"/>
<path d="M260 170L264 215M290 170L286 215" stroke="#ce626b" stroke-width="3"/>
<path d="M268 60V102" stroke="#8295a1" stroke-width="1.2" stroke-dasharray="3 3"/>
</g>
<text x="268" y="48" text-anchor="middle" font-size="11" fill="#506a7c">Third molar · ${t.angle}°</text>
<path d="M40 244H360" stroke="#ad4b5c" stroke-width="1.5" stroke-dasharray="6 4"/>
<text x="200" y="262" text-anchor="middle" font-size="11" fill="#ad4b5c">inferior alveolar canal (schematic)</text>
<text x="200" y="276" text-anchor="middle" fill="#8295a1" font-size="9">Winter angulation · Schematic, not to scale</text>
</svg>`}var sd=[[`Tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK557543/`]],cd=[{id:`healthy`,name:`Healthy`,cue:`Baseline`,finding:`Intact enamel caps with corticated crests sitting within about 1 mm of the CEJs.`,interpretation:`No radiographic disease. Films miss early lesions, so the clinic still rules.`,lesion:null,boneLoss:!1},{id:`enamel`,name:`Enamel caries (E1–E2)`,cue:`Watch closely`,finding:`Proximal radiolucency confined to the enamel cap, not crossing the DEJ.`,interpretation:`Non-cavitated enamel lesions remineralize; cavitated ones join the simulator stages. Confirm clinically.`,lesion:`enamel`,boneLoss:!1},{id:`dentin`,name:`Dentin caries (D2–D3)`,cue:`Restore`,finding:`Radiolucent wedge crossing the DEJ into middle dentin, still short of the pulp chamber.`,interpretation:`Selective excavation with a bonded restoration. Remember films underestimate depth.`,lesion:`dentin`,boneLoss:!1},{id:`bone`,name:`Crestal bone loss`,cue:`Probe it`,finding:`Crests dropped several millimeters with a vertical defect; the crowns themselves read sound.`,interpretation:`Periodontal staging needs probing and attachment levels — the film alone never stages disease.`,lesion:null,boneLoss:!0}],ld=(e,t)=>`<g>
<rect x="${e}" y="${t}" width="70" height="90" rx="8" fill="#dcdcdc"/>
<rect x="${e+8}" y="${t+8}" width="54" height="74" fill="#9a9a9a"/>
<rect x="${e+25}" y="${t+25}" width="20" height="40" fill="#33383e"/>
</g>`;function ud(e,t=!0){let n=cd.find(t=>t.id===e)||cd[0],r=n.boneLoss?152:122,i=n.boneLoss?148:178,a=``;n.lesion===`enamel`&&(a+=`<path id="bw-lesion" d="M146 58L154 58L154 76L146 76Z" fill="#3a3f45"/>`),n.lesion===`dentin`&&(a+=`<path id="bw-lesion" d="M150 66L150 102L128 92Z" fill="#3a3f45"/>`),n.boneLoss&&(a+=`<path id="bw-lesion" d="M160 122L176 122L176 152L168 156L160 152Z" fill="#3a3f45"/>`);let o=n.lesion===`enamel`?`<path d="M154 67H186" stroke="#e08a8a" stroke-width="1"/><text x="190" y="71" fill="#e08a8a">Lesion</text>`:n.lesion===`dentin`?`<path d="M150 84H186" stroke="#e08a8a" stroke-width="1"/><text x="190" y="88" fill="#e08a8a">Lesion</text>`:n.boneLoss?`<path d="M176 140H210" stroke="#e08a8a" stroke-width="1"/><text x="214" y="144" fill="#e08a8a">Bony defect</text>`:``,s=t?`<g font-size="11" fill="#9fd0ff">
<path d="M84 45H44" stroke="#9fd0ff" stroke-width="1"/><text x="40" y="49" text-anchor="end">Enamel</text>
<path d="M88 68H60" stroke="#9fd0ff" stroke-width="1" stroke-dasharray="2 2"/><text x="56" y="72" text-anchor="end">DEJ</text>
<path d="M104 92H60" stroke="#9fd0ff" stroke-width="1"/><text x="56" y="96" text-anchor="end">Dentin</text>
<path d="M125 50H150" stroke="#9fd0ff" stroke-width="1"/><text x="154" y="54">Pulp</text>
<path d="M70 ${r}H40" stroke="#9fd0ff" stroke-width="1"/><text x="36" y="${r+4}" text-anchor="end">Crest</text>
<path d="M150 115H186" stroke="#9fd0ff" stroke-width="1"/><text x="190" y="119">CEJ</text>
${o}
</g>`:``;return`<svg class="tooth-section" viewBox="-40 0 440 300" role="img" aria-label="Bitewing case: ${n.name}. Schematic radiograph, not a patient film.">
<rect x="4" y="4" width="392" height="292" rx="10" fill="#23282e"/>
${ld(80,25)}${ld(230,25)}${ld(80,185)}${ld(230,185)}
<path d="M20 ${r}H70M310 ${r}H380" stroke="#dcdcdc" stroke-width="2"/>
<path d="M20 ${i}H70M310 ${i}H380" stroke="#dcdcdc" stroke-width="2"/>
${a}${s}
<text x="200" y="292" text-anchor="middle" fill="#8295a1" font-size="9">Schematic bitewing · Not a patient film</text>
</svg>`}var dd=[{id:`missing`,title:`Structures this atlas does not contain`},{id:`restorative`,title:`Caries, root canals & crowns`}],fd=[{id:`sinuses`,group:`missing`,title:`Paranasal sinuses`,covers:`Frontal, ethmoid, sphenoid, and maxillary sinuses with the nasolacrimal duct.`,author:`UMich Anatomy`,page:`https://sketchfab.com/3d-models/paranasal-sinuses-7910c473f85f4562b590297bff050976`,embed:`https://sketchfab.com/models/7910c473f85f4562b590297bff050976/embed`,license:`CC BY-NC`,note:`Built from BodyParts3D, the same source family as this atlas.`},{id:`tmj-capsule`,group:`missing`,title:`TMJ capsule`,covers:`Temporomandibular joint capsule by a dental school teaching collection.`,author:`University of Dundee, School of Dentistry`,page:`https://sketchfab.com/3d-models/capsule-tmj-3456d42d5c8a478cb6fbf87b85e587ae`,embed:`https://sketchfab.com/models/3456d42d5c8a478cb6fbf87b85e587ae/embed`,license:`As listed on Sketchfab`,note:`External teaching model; its positioning is the author's, not registered onto this skull.`},{id:`molar-cavity`,group:`restorative`,title:`Molar with cross-section and cavity`,covers:`A full molar beside a sectioned tooth and a sectioned tooth carrying a cavity — caries depth in the round.`,author:`iqcenter`,page:`https://sketchfab.com/3d-models/molar-tooth-with-cross-section-and-cavity-be96ffcd99074184bc29e51985949558`,embed:`https://sketchfab.com/models/be96ffcd99074184bc29e51985949558/embed`,license:`As listed on Sketchfab`,note:`Pairs with the caries simulator: compare these depths with the five simulator stages.`},{id:`endo-canine`,group:`restorative`,title:`Canine endodontic anatomy`,covers:`Single-rooted endodontic anatomy from a dental school teaching collection.`,author:`University of Dundee, School of Dentistry`,page:`https://sketchfab.com/3d-models/maxillary-canine-endodontic-1d050e51478e4cae804ccbe51f3ae54f`,embed:`https://sketchfab.com/models/1d050e51478e4cae804ccbe51f3ae54f/embed`,license:`As listed on Sketchfab`,note:`Compare with the canal explorer's conceptual maps before any clinical reading.`},{id:`molar-two-canals`,group:`restorative`,title:`Molar with two root canals`,covers:`Maxillary first molar showing two root canals — multirooted endodontics.`,author:`University of Dundee, School of Dentistry`,page:`https://sketchfab.com/3d-models/maxillary-first-molar-with-two-root-canals-9481d0b5150b44f2bfbbb53b688cdf87`,embed:`https://sketchfab.com/models/9481d0b5150b44f2bfbbb53b688cdf87/embed`,license:`CC BY`,note:`Redistribute freely with credit; see the model page for the full terms.`},{id:`decay-progression`,group:`restorative`,title:`Tooth decay progression`,covers:`Dental caries advancing stage by stage — the external mirror of the in-app caries simulator.`,author:`Ebers`,page:`https://sketchfab.com/3d-models/tooth-decay-progression-dental-caries-4aeb54b6f5ca4615b36cbdcdf398b27b`,embed:`https://sketchfab.com/models/4aeb54b6f5ca4615b36cbdcdf398b27b/embed`,license:`As listed on Sketchfab`,note:`Walk the five simulator stages first, then inspect each depth here in the round.`},{id:`crown-prep`,group:`restorative`,title:`Crown preparation`,covers:`A prepared tooth showing how much structure a crown removes — the cost of cuspal coverage.`,author:`Dental 3D`,page:`https://sketchfab.com/3d-models/crown-preparation-0439ccf0363b44bdaa9e2713b0a27011`,embed:`https://sketchfab.com/models/0439ccf0363b44bdaa9e2713b0a27011/embed`,license:`As listed on Sketchfab`,note:`Read alongside the ferrule and post-and-core teaching: coverage protects, preparation costs.`}],pd=()=>matchMedia(`(max-width: 860px)`).matches,md=e=>Z.opacity.get(e)??1,hd=e=>{let t={search:`<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>`,layers:`<path d="m12 3 10 6-10 6L2 9Z"/><path d="m2 13 10 6 10-6M2 17l10 6 10-6"/>`,book:`<path d="M12 6c-3-3-7-3-10-2v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-3-1-7-1-10 2v15"/>`,tooth:`<path d="M12 5C6-1 1 5 4 12c1 3 1 9 4 9 2 0 1-8 4-8s2 8 4 8c3 0 3-6 4-9 3-7-2-13-8-7Z"/>`,quiz:`<path d="M9 3H5v19h14V3h-4M9 2h6v4H9Z"/><path d="m8 13 3 3 5-6"/>`,reset:`<path d="M3 10a9 9 0 1 1 1 8M3 3v7h7"/>`,expand:`<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>`,arrow:`<path d="m9 5 7 7-7 7"/>`,info:`<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>`,eye:`<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>`,sun:`<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5M19.1 4.9l-1.5 1.5M6.4 17.6l-1.5 1.5"/>`,moon:`<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>`,separate:`<path d="M12 4v16"/><path d="m7 9-4 3 4 3"/><path d="m17 9 4 3-4 3"/>`};return`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t[e]||t.tooth}</svg>`},X=e=>String(e).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&#39;`})[e]),gd=[`bones`,`teeth`,`gingiva`,`neck`,`arteries`,`veins`,`nerves`,`glands`,`soft`,`airway`],Z={selected:`FJ3289`,layers:new Set(gd),age:`adult`,arches:!1,toothDetail:!1,perioFocus:!1,cutaway:!0,sectionDepth:0,autoDetail:!0,hiddenTissues:new Set,isolated:!1,opacity:new Map,landmark:null,masticatory:!0,hidden:new Set,modelView:`jaw`,archSource:`published`,toothSource:`toothfairy`,cutAxis:`a`,cutPosition:50,cutTilt:0,cutRotate:0,cutFlip:!1,explode:0,tab:`anatomy`,query:``,fdi:36,dentalTab:`morphology`,topic:`mandible`,quiz:0,answers:[],saved:new Set,mode:`3d`,detail:!0,tissue:`pulp`,tissueLayers:new Set(Su.map(e=>e.id)),pattern:0,stage:`cap`,caries:`sound`,filling:0,cariesSection:!0,impaction:`mesioangular`,bitewing:`healthy`,bwLabels:!0,externalLoaded:new Set,schematic:!0};try{Z.saved=new Set(JSON.parse(localStorage.getItem(`omf-saved`)||`[]`))}catch{}try{Z.detail=pu(location.search,localStorage.getItem(`omf-detail`)),new URLSearchParams(location.search).has(`detail`)&&localStorage.setItem(`omf-detail`,Z.detail?`1`:`0`)}catch{}var Q,_d,vd=null,yd=[[`enamel`,`Enamel`],[`dentin`,`Dentin`],[`pulp`,`Pulp & canals`],[`cementum`,`Cementum`],[`pdl`,`Ligament`],[`bone`,`Bone`],[`gingiva`,`Gingiva`]],bd=`Rotate to inspect the section. Teaching geometry built by this project, not a scan and not a patient.`,xd=()=>yd.map(([e,t])=>`<button data-tissue3d="${e}" aria-pressed="${!Z.hiddenTissues.has(e)}">${t}</button>`).join(``);document.querySelector(`#app`).innerHTML=`
  <div class="studio">
  <div id="viewer" class="scene"></div><div class="vignette" aria-hidden="true"></div>
  <div id="teaching-view" hidden></div>

  <div class="identity">
    <a class="brand" href="/" aria-label="GAD DEN home"><span class="brand-mark">${hd(`tooth`)}</span><span class="brand-word">GAD<span class="brand-light"> DEN</span></span></a>
    <span class="eyebrow"><span class="live-dot"></span>Oral &amp; maxillofacial anatomy</span>
    <span class="breadcrumb">Anatomy / Head &amp; neck</span>
    <h1 id="stage-title">Head &amp; neck</h1>
    <small id="resolution-status" role="status">Preparing surface detail</small>
    <label class="detail-toggle"><input id="detail-toggle" type="checkbox" checked> Original detail</label>
  </div>

  <nav class="tab-bar" aria-label="Main navigation">${[[`anatomy`,`layers`,`Explore`,`Explore anatomy`],[`dental`,`tooth`,`Dental`,`Dental atlas`],[`study`,`book`,`Study`,`Study guide`],[`quiz`,`quiz`,`Test`,`Self-test`]].map(([e,t,n,r])=>`<button data-tab="${e}" class="nav-button ${e===`anatomy`?`active`:``}" title="${r}">${hd(t)}<span>${n}</span></button>`).join(``)}</nav>

  <div class="top-actions">
    <button class="icon-button" id="theme" title="Switch between light and dark" aria-label="Switch between light and dark"></button>
    <button class="icon-button" id="reset" title="Reset view and layers" aria-label="Reset view and layers">${hd(`reset`)}</button>
    <button id="toggle-details" aria-expanded="false">Details</button>
  </div>

  <aside class="sidebar panel">
    <div class="choices">
      <label class="age-choice"><span>Dentition</span><select id="age"><option value="adult">Adult · permanent</option><option value="child">Child · primary</option><option value="mixed">Child · mixed</option></select></label>
    </div>
    <label class="search">${hd(`search`)}<input id="search" type="search" placeholder="Find a structure or FDI number…" aria-label="Search structures or FDI number"><kbd>/</kbd></label>
    <div id="browser"></div>
    <div class="sidebar-bottom"><button id="coverage">${hd(`info`)} Model coverage</button><span id="source-caption">BodyParts3D 4.0 · Adult reference</span></div>
  </aside>
  <button id="mobile-library" aria-expanded="false" aria-label="Layers and structure library" title="Layers and structure library">${hd(`layers`)}<span>Layers</span></button>

  <div class="view-controls panel" aria-label="Camera views">
    <div class="view-pills">${[`oblique`,`anterior`,`lateral`,`inferior`].map((e,t)=>`<button data-view="${e}" class="${t===0?`active`:``}" title="${e[0].toUpperCase()+e.slice(1)} view"><span>${e[0].toUpperCase()+e.slice(1)}</span></button>`).join(``)}</div>
    <i role="presentation"></i>
    <div class="zoom-controls"><button id="zoom-in" aria-label="Zoom in">+</button><button id="zoom-out" aria-label="Zoom out">−</button><button id="fit" aria-label="Fit visible anatomy" title="Fit visible anatomy">${hd(`expand`)}</button></div>
  </div>

  <div id="mode-bar" class="panel" hidden><button data-mode="3d" class="active"><span>3D anatomy</span></button><button data-mode="section"><span>Tooth &amp; periodontium</span></button><button data-mode="canals"><span>Root canal explorer</span></button><button data-mode="caries"><span>Caries &amp; filling</span></button><button data-mode="surgery"><span>Impaction &amp; X-ray</span></button><button data-mode="external"><span>External 3D</span></button><button data-mode="development"><span>Tooth development</span></button><button data-mode="models"><span>Source models</span></button></div>
  <div id="load-status" class="panel" role="status"><strong>Preparing the anatomy</strong><span id="load-detail">Loading the head and neck assembly</span><div class="loading-track"><i id="load-bar"></i></div></div>

  <section id="dental-3d-controls" class="panel" hidden data-tool="tissues" aria-label="3D dental inspection"><div class="detail-actions"><button id="exit-tooth"><span>Back to ${Z.age===`adult`?`head & neck`:`dental arches`}</span></button></div><div class="tool-tabs">${[[`tissues`,`Tissues`],[`cut`,`Cut`],[`about`,`Notes`]].map(([e,t])=>`<button data-tool="${e}" class="${e===`tissues`?`active`:``}">${t}</button>`).join(``)}</div><div class="tool-body"><div class="cut-controls"><label class="cut-enable"><input id="cutaway" type="checkbox" checked> Cutaway</label><div class="cut-axes">${[[`a`,`Longitudinal A`,`Long. A`],[`b`,`Longitudinal B`,`Long. B`],[`crossing`,`Crossing`,`Cross`]].map(([e,t,n])=>`<button data-cut-axis="${e}" data-short="${n}" class="${e===`a`?`active`:``}"><span>${t}</span></button>`).join(``)}</div>
  <label class="section-slider"><span>Cutting position <output id="section-depth-out">50%</output></span><input id="section-depth" type="range" min="0" max="100" value="50"></label>
  <label class="section-slider"><span>Tilt <output id="cut-tilt-out">0°</output></span><input id="cut-tilt" type="range" min="-45" max="45" value="0"></label>
  <label class="section-slider"><span>Rotate <output id="cut-rotate-out">0°</output></span><input id="cut-rotate" type="range" min="-90" max="90" value="0"></label>
  <div class="cut-actions"><button id="cut-flip"><span>Reverse the side that remains</span></button><button id="cut-face"><span>Face the cut</span></button><button id="cut-whole"><span>View the whole</span></button></div>
  <p class="fine-print">Longitudinal A and B are the two vertical planes of the model's own frame and Crossing is the horizontal one. None of them is a fixed buccolingual or mesiodistal direction: neither dataset records which of its axes is which.</p></div><div class="tissue-3d-buttons">${xd()}</div><span id="tissue-3d-status" role="status">${bd}</span></div></section>

  <svg id="orientation" viewBox="-50 -50 100 100" aria-hidden="true"><g id="orientation-axes"></g></svg>
  <section id="model-controls" class="panel" hidden aria-label="Published dental models"></section>
  <div class="caption-stack"><p class="age-notice" id="age-notice"></p><div class="stage-caption"><span id="visible-count">Preparing anatomy</span><i class="caption-line"></i><span class="drag-hint">Drag to rotate · Scroll to zoom</span></div></div>
  <div class="stage-bottom panel">
    <div class="dock-row dock-selection"><div class="stage-bottom-name"><strong id="selection-name">Mandible</strong><span id="selection-caption">Selected structure</span></div><button id="isolate">${hd(`eye`)} <span>Isolate structure</span></button><button data-clear-selection aria-label="Clear selection" title="Clear selection">×</button></div>
    <div class="dock-row dock-separation"><div class="explode-control"><div class="explode-label"><label for="explode">Separate structures</label><output id="explode-output">0%</output></div><input id="explode" type="range" min="0" max="100" value="0" aria-label="Separate structures"><div class="slider-endpoints"><span>Assembled</span><span>Every structure</span></div><p class="dock-note">Separation is a layout of the parts list, not a dissection order.</p></div><button id="reassemble-dock" title="Reassemble and reset the view">${hd(`reset`)}<span>Reset</span></button></div>
    <button id="dock-switch" aria-pressed="false" aria-label="Separation controls" title="Separation controls">${hd(`separate`)}</button>
  </div>

  <aside class="inspector panel" id="inspector" aria-label="Anatomy details"></aside><button class="close-inspector" id="close-inspector" aria-label="Close anatomy details">×</button>

  <footer class="studio-footer"><span>Built for dental learning.</span><span class="footer-note">Educational reference. Not for diagnosis or treatment planning.</span><button id="privacy">Privacy</button><button id="credits">Credits &amp; references</button></footer>
  <div id="consent" class="panel" role="dialog" aria-modal="false" aria-labelledby="consent-title" hidden>
    <strong id="consent-title">Analytics</strong>
    <p>This atlas can count visits with Google Analytics. Until you choose, it is loaded but switched off: it stores nothing and sets no cookies. The atlas works either way.</p>
    <div class="consent-actions"><button id="consent-accept">Accept</button><button id="consent-decline">Decline</button></div>
  </div>
  </div>
  <div id="part-hover" class="part-hover" hidden aria-hidden="true"></div>
  <dialog id="modal"><button id="close-modal" class="close" aria-label="Close dialog">×</button><div id="modal-content"></div></dialog>`;var Sd=`omf-consent`,Cd=()=>{try{return localStorage.getItem(Sd)}catch{return null}};function wd(e){typeof window.gtag==`function`&&window.gtag(`consent`,`update`,{analytics_storage:e?`granted`:`denied`})}function Td(){let e=location.hostname.split(`.`),t=[``];for(let n=0;n<e.length-1;n++){let r=e.slice(n).join(`.`);t.push(`; domain=${r}`,`; domain=.${r}`)}for(let e of document.cookie.split(`;`)){let n=e.split(`=`)[0].trim();if(/^_ga/.test(n))for(let e of t)document.cookie=`${n}=; max-age=0; path=/${e}`}}function Ed(e){document.querySelector(`#consent`).hidden=!e}function Dd(e){try{localStorage.setItem(Sd,e)}catch{}Ed(!1),wd(e===`granted`),e!==`granted`&&Td()}var Od=`<span class="schematic-badge" title="Schematic teaching geometry, not a segmented source mesh">Schematic</span>`,kd=e=>!!e?.schematic,Ad=()=>document.querySelector(`#part-hover`);function jd(e,t){let n=Ad();if(!e||!t){n.hidden=!0;return}n.innerHTML=`${X(ll(e))}${kd(e)?Od:``}`,n.hidden=!1;let{width:r,height:i}=n.getBoundingClientRect();n.style.left=`${Math.min(t.x+16,innerWidth-r-12)}px`,n.style.top=`${t.y+i+26>innerHeight?t.y-i-14:t.y+18}px`}function Md(e){document.documentElement.dataset.theme=e;try{localStorage.setItem(`omf-theme`,e)}catch{}let t=document.querySelector(`#theme`);t.innerHTML=hd(e===`dark`?`sun`:`moon`),t.setAttribute(`aria-pressed`,String(e===`dark`)),t.title=e===`dark`?`Switch to the light theme`:`Switch to the dark theme`}Md(document.documentElement.dataset.theme===`dark`?`dark`:`light`),document.querySelector(`#theme`).onclick=()=>Md(document.documentElement.dataset.theme===`dark`?`light`:`dark`);function Nd(e){Z.detail=!!e;try{localStorage.setItem(`omf-detail`,Z.detail?`1`:`0`)}catch{}let t=document.querySelector(`#detail-toggle`);t&&(t.checked=Z.detail,t.title=Z.detail?`Original detail loads per structure (fetches mesh files)`:`Optimized meshes only — no per-structure downloads`),Q&&$()}Nd(Z.detail),document.querySelector(`#detail-toggle`).onchange=e=>Nd(e.target.checked);function $(){document.body.classList.toggle(`tooth-inspection`,Z.toothDetail&&Z.mode===`3d`),_d?.update(Z);let e=Z.explode>0&&!Z.arches&&!Z.toothDetail&&Z.age===`adult`;document.querySelector(`.drag-hint`).textContent=e?Z.explode>=95?`Parts inventory · Drag to pan · Zoom in to reassemble`:`Separating structures · Keep zooming out for inventory`:`Drag to rotate · Scroll to zoom`,document.querySelector(`#viewer`).dataset.explode=String(Z.explode);let t=Q.parts.find(e=>e.id===Z.selected);document.querySelector(`#selection-name`).textContent=!Z.selected&&!Z.toothDetail?`No structure selected`:Z.toothDetail||Z.arches||Z.age!==`adult`?`FDI ${Z.fdi} · ${$l(Z.fdi).fullName}`:t?ll(t):`Head & neck`,document.querySelector(`#selection-caption`).textContent=Z.toothDetail?Z.perioFocus?`Schematic 3D periodontium`:`Schematic 3D internal anatomy`:Z.isolated?`Isolated view`:Z.selected?`Selected structure`:`Click a structure to inspect it`,document.querySelector(`#isolate`).disabled=!Z.selected&&!Z.toothDetail,document.querySelector(`#isolate`).innerHTML=`${hd(`eye`)} <span>${Z.toothDetail?`Back to assembly`:Z.arches||Z.age!==`adult`?`Inspect selected tooth`:Z.isolated?`Restore assembly`:`Isolate structure`}</span>`;let n=_d?.publishedArch?.(),r=_d?.publishedTooth?.();document.querySelector(`#visible-count`).textContent=Z.toothDetail?`3D tooth & periodontium`:Z.arches||Z.age!==`adult`?n?`${n.toothCount} published teeth`:`${iu(Z.age).length} schematic teeth`:`${Z.isolated?1:Q.parts.filter(e=>Z.layers.has(e.group)).length} structures visible`,document.querySelector(`#dental-3d-controls`).hidden=!Z.toothDetail||Z.mode!==`3d`,document.querySelector(`#exit-tooth span`).textContent=Z.age===`adult`&&!Z.arches?`Back to head & neck`:`Back to dental arches`,document.querySelector(`#age-notice`).textContent=Z.toothDetail?r?r.caption:Z.perioFocus?`Schematic periodontium · Gingiva, ligament, cementum and alveolar bone at the cervical third`:`Schematic tooth anatomy · Tissue thickness exaggerated for visibility`:Z.age===`adult`?Z.arches?n?`${n.caption} · ${n.license}`:`Permanent dentition · 32 teeth including third molars · Schematic arches`:`Adult male reference · Select a tooth, then zoom to reveal internal anatomy`:Z.age===`child`?`Primary dentition · 20 teeth · Schematic arches, not a pediatric head scan`:`Mixed dentition · 24-tooth example · Eruption and tooth count vary`}function Pd(e=!0){document.body.classList.toggle(`details-open`,e),document.querySelector(`#toggle-details`).setAttribute(`aria-expanded`,String(e)),document.querySelector(`#inspector`).inert=!e}var Fd=matchMedia(`(min-width: 861px)`);Fd.addEventListener(`change`,e=>Pd(e.matches));function Id(e=Z.fdi,{periodontium:t=!1}={}){if(Z.explode=0,Z.fdi=e,Z.perioFocus=t,Z.selected=eu(Q.parts,e)?.id||`tooth:${e}`,Z.toothDetail=!0,Z.isolated=!1,Z.hiddenTissues.clear(),ff(`dental`),af(`3d`),document.querySelector(`#inspector`).scrollTop=0,matchMedia(`(max-width: 767px)`).matches&&Pd(!1),$(),t){Z.cutaway=!0,Z.sectionDepth=50;let e=document.querySelector(`#cutaway`);e&&(e.checked=!0);let t=document.querySelector(`#section-depth`);t&&(t.value=`50`)}document.querySelectorAll(`[data-tissue3d]`).forEach(e=>e.setAttribute(`aria-pressed`,`true`)),Qd(),requestAnimationFrame(()=>requestAnimationFrame(()=>{_d?.view(`oblique`,!0),Qd()}))}function Ld(e){Z.explode=0,Z.age=e,Z.arches=!0,Z.fdi=e===`child`?75:36,Z.selected=`tooth:${Z.fdi}`,Z.toothDetail=!1,Z.isolated=!1,Z.query=``,document.querySelector(`#search`).value=``,document.querySelector(`#age`).value=e,document.querySelector(`#source-caption`).textContent=`Schematic dental development model`,af(`3d`),ff(`dental`),Bd(),$(),requestAnimationFrame(()=>requestAnimationFrame(()=>_d?.view(`oblique`,!0)))}function Rd(){let e=Z.toothDetail;Z.selected=null,Z.topic=``,Z.isolated=!1,Z.toothDetail=!1,!Z.arches&&Z.tab===`dental`&&ff(`anatomy`),af(`3d`),Pd(!1),Bd(),Wd(),$(),e&&requestAnimationFrame(()=>_d?.view(`oblique`,Z.arches))}function zd(e){if(!e||Z.selected===e&&!Z.arches&&!Z.toothDetail){Rd();return}let t=Q.parts.find(t=>t.id===e);if(!t)return;Z.age!==`adult`&&Ld(`adult`),Z.arches=!1,Z.toothDetail=!1,Z.selected=e,Z.masticatory!==!1&&al.has(t.id)||Z.layers.add(t.group),Z.landmark&&(Z.landmark=null,_d?.showLandmark(null)),bf(!1),pd()&&yf();let n=cl(t.name);n?(Z.fdi=n,ff(`dental`)):(Z.topic=ul.find(e=>e.match.test(t.name))?.id||``,Z.tab===`dental`&&ff(`anatomy`)),$(),Bd(),Wd(),uf(),Pd(),Z.isolated&&_d?.view(`oblique`,!0)}function Bd(){if(Z.arches||Z.age!==`adult`){let e=Z.age===`child`;document.querySelector(`#browser`).innerHTML=`<div class="section-label"><h3>${Z.age===`adult`?`Permanent`:e?`Primary`:`Mixed`} dentition</h3><span>${iu(Z.age).length}</span></div><p class="fine-print">${Z.age===`adult`?`A complete permanent dentition has 32 teeth including third molars. All teeth here are schematic; the separate adult head model contains 28 source tooth surfaces.`:e?`A complete primary dentition has 20 teeth, with no premolars. This teaching model represents erupted teeth before shedding.`:`This example combines permanent incisors and first molars with primary canines and molars. It is one stage, not a universal tooth count or age prediction.`}</p><p class="fine-print">Primary teeth have relatively larger pulp chambers, thinner enamel and dentin, and more divergent molar roots. Jaw growth, developing tooth buds, root resorption, and pediatric muscles/vessels are not simulated.</p><button id="adult-anatomy" class="full-width">Explore adult head & neck</button><div class="structure-list">${iu(Z.age).filter(e=>`${e} ${$l(e).fullName}`.toLowerCase().includes(Z.query.toLowerCase())).map(e=>`<button data-child-tooth="${e}" class="structure"><span>FDI ${e} · ${$l(e).name}</span>${hd(`arrow`)}</button>`).join(``)}</div>${Hd([`AAPD: developing dentition`,`https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition.pdf`])}${Hd([`Primary tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK573074/`])}`,document.querySelector(`#adult-anatomy`).onclick=()=>{Ld(`adult`),ff(`anatomy`),_d?.view()},document.querySelectorAll(`[data-child-tooth]`).forEach(e=>e.onclick=()=>Id(Number(e.dataset.childTooth)));return}let e=Z.query.toLowerCase().trim(),t=Z.explode>=95,n=Q.parts.filter(n=>(!t||(Z.isolated?n.id===Z.selected:Z.layers.has(n.group)))&&`${ll(n)} ${n.id} ${n.conceptId} ${cl(n.name)||``}`.toLowerCase().includes(e));t&&n.sort((e,t)=>fl.indexOf(pl(e))-fl.indexOf(pl(t))||ll(e).localeCompare(ll(t)));let r=n.map((e,r)=>{let i=pl(e);return`${t&&(r===0||pl(n[r-1])!==i)?`<h4 class="inventory-type" data-inventory-type="${i}">${X(ol[i].name)}</h4>`:``}<button data-part="${e.id}" class="structure ${e.id===Z.selected?`selected`:``} ${kd(e)?`is-schematic`:``}"><span class="tiny-dot" style="background:${ol[e.group].color}"></span><span>${X(ll(e))}</span>${kd(e)?Od:``}${cl(e.name)?`<small>${cl(e.name)}</small>`:``}${hd(`arrow`)}</button>`}).join(``),i=document.querySelector(`#browser`);i.innerHTML=`<div class="section-label"><h3>${e?`Search results`:`Systems`}</h3><span>${n.length}</span></div>${e?``:`<div class="layer-presets"><button data-preset="all">All</button><button data-preset="skeleton">Skeleton</button><button data-preset="vascular">Vessels</button><button data-preset="neuro">Nerves</button><button data-preset="none">Hide all</button></div><label class="layer schematic-switch"><span class="layer-dot schematic-dot"></span><span>Schematic structures</span><span class="layer-count">${Q.parts.filter(kd).length}</span><input type="checkbox" data-schematic ${Z.schematic?`checked`:``} aria-label="Show schematic structures"></label><p class="fine-print schematic-note">Nerves, vessels, glands, the sinus and the joint disc that the source scan omits, drawn onto this skull.</p><label class="layer schematic-switch"><span class="layer-dot" style="background:${ol.muscles.color}"></span><span>Muscles of mastication</span><span class="layer-count">${Q.parts.filter(e=>al.has(e.id)).length}</span><input type="checkbox" data-masticatory ${Z.masticatory?`checked`:``} aria-label="Show the muscles of mastication"></label><p class="fine-print schematic-note">Masseter, temporalis, the pterygoids and buccinator stay on with the muscle layer off, because they are what this atlas is about.</p>`}
    ${e?``:Object.entries(ol).filter(([e])=>Q.parts.some(t=>t.group===e)).map(([e,t])=>(()=>{let n=Q.parts.filter(t=>t.group===e),r=n.filter(kd).length;return`<div class="layer"><button class="layer-name" data-solo="${e}" title="Show only ${t.name.toLowerCase()}"><span class="layer-dot" style="background:${t.color}"></span><span>${t.name}</span><span class="layer-count">${n.length-r}${r?`<i title="${r} schematic structures">+${r}</i>`:``}</span></button><input type="checkbox" data-layer="${e}" ${Z.layers.has(e)?`checked`:``} aria-label="Show ${t.name}"><input class="layer-fade" type="range" min="15" max="100" value="${Math.round(md(e)*100)}" data-opacity="${e}" aria-label="${t.name} opacity" title="Fade ${t.name.toLowerCase()} to see through them"></div>`})()).join(``)}
    ${!e&&Z.hidden.size?`<div class="hidden-row"><span>${Z.hidden.size} structure${Z.hidden.size===1?``:`s`} hidden</span><button id="show-hidden">Show again</button></div>`:``}
    ${e?``:`<p class="fine-print fade-note">Each slider fades that layer. Fading bone is how a nerve or vessel inside it becomes visible; a selected structure always stays solid.</p><div class="section-label"><h3>Structure library</h3><span>${Q.parts.length}</span></div>`}
    ${t?`<div class="inventory-heading"><strong>Parts inventory · ${n.length}</strong><p>Every visible structure is separated in the 3D view. Select a name below; zoom in to reassemble. Use All to include hidden systems.</p><button id="reassemble">Reassemble head & neck</button></div>`:``}
    <details id="structure-library" ${e||t?`open`:``}><summary>${t?`Names of displayed parts`:`Browse named structures`}</summary><div class="structure-list">${n.length?r:`<p class="empty">No matching structure. Try “mandible”, “tongue”, or “36”.</p>`}</div></details>`,i.querySelector(`#reassemble`)?.addEventListener(`click`,()=>Vd(0)),t&&(i.prepend(i.querySelector(`#structure-library`)),i.prepend(i.querySelector(`.inventory-heading`))),i.querySelectorAll(`[data-preset]`).forEach(e=>e.onclick=()=>{Z.layers=new Set(e.dataset.preset===`all`?Object.keys(ol):e.dataset.preset===`skeleton`?[`bones`,`neck`,`teeth`]:e.dataset.preset===`vascular`?[`arteries`,`veins`]:e.dataset.preset===`neuro`?[`nerves`,`bones`,`teeth`]:[]),Z.toothDetail=!1,Z.isolated=!1,$(),Bd()});let a=i.querySelector(`[data-schematic]`);a&&(a.onchange=()=>{Z.schematic=a.checked,$(),Bd()}),i.querySelectorAll(`[data-solo]`).forEach(e=>e.onclick=()=>{Z.layers=new Set([e.dataset.solo]),Z.isolated=!1,Z.toothDetail=!1,$(),Bd()}),i.querySelectorAll(`[data-layer]`).forEach(e=>e.onchange=()=>{Z.isolated=!1,Z.toothDetail=!1,e.checked?Z.layers.add(e.dataset.layer):Z.layers.delete(e.dataset.layer),$(),t&&Bd()}),i.querySelectorAll(`[data-part]`).forEach(e=>e.onclick=()=>zd(e.dataset.part));let o=i.querySelector(`#show-hidden`);o&&(o.onclick=()=>{Z.hidden.clear(),Z.masticatory=!0,Bd(),$()});let s=i.querySelector(`[data-masticatory]`);s&&(s.onchange=()=>{Z.masticatory=s.checked,$()}),i.querySelectorAll(`[data-opacity]`).forEach(e=>{e.oninput=()=>{let t=Number(e.value)/100;t>=1?Z.opacity.delete(e.dataset.opacity):Z.opacity.set(e.dataset.opacity,t),$()}})}function Vd(e){let t=Z.explode>=95;Z.explode=Math.round(Math.max(0,Math.min(100,e)));let n=document.querySelector(`#explode`);n&&(n.value=String(Z.explode));let r=document.querySelector(`#explode-output`);r&&(r.value=`${Z.explode}%`),Z.explode>0&&pd()&&bf(!0),$(),t!==Z.explode>=95&&(Bd(),document.querySelector(`#browser`).scrollTop=0,document.querySelector(`#mobile-library span`).textContent=Z.explode>=95?`Parts inventory`:`Layers`,pd()&&(document.querySelector(`.sidebar`).classList.toggle(`expanded`,Z.explode>=95),document.querySelector(`#mobile-library`).setAttribute(`aria-expanded`,String(Z.explode>=95))))}function Hd(e){return`<a class="source-link" target="_blank" rel="noreferrer" href="${e[1]}">${e[0]} ↗</a>`}function Ud(e,t,n=`Anatomy notes`){return`<div class="detail-heading"><span class="detail-tag">${n}</span><h2>${e}</h2><p>${t}</p></div>`}function Wd(){let e=document.querySelector(`#inspector`);if(Z.tab===`dental`)return nf(e);if(Z.tab===`quiz`)return df(e);if(Z.tab===`study`){e.innerHTML=Ud(`Learn by region.`,`Short explorations to connect structure with practice.`,`Study guide`)+`<div class="study-list">${ul.map(e=>`<button data-topic="${e.id}"><span>${hd(e.id===`dentition`?`tooth`:`book`)}</span><div><strong>${e.title}</strong><small>${e.subtitle}</small></div>${hd(`arrow`)}</button>`).join(``)}<button id="open-development"><span>${hd(`tooth`)}</span><div><strong>How a tooth develops</strong><small>Odontogenesis, chronology &amp; developmental anomalies</small></div>${hd(`arrow`)}</button></div><div class="detail-body clinical-library"><h3>Clinical anatomy reference</h3>${Eu.map(e=>`<details><summary>${e.title}</summary>${e.sections.map(([e,t])=>`<h3>${e}</h3><p>${t}</p>`).join(``)}${Hd(e.source)}</details>`).join(``)}</div><div class="note"><h3>Your saved structures</h3>${Z.saved.size?Q.parts.filter(e=>Z.saved.has(e.id)).map(e=>`<button class="text-button" data-part="${e.id}">${X(ll(e))}</button>`).join(``):`<p>Save a structure from its anatomy notes to revisit it here.</p>`}</div>`,e.querySelector(`#open-development`).onclick=()=>{ff(`dental`),af(`development`)},e.querySelectorAll(`[data-topic]`).forEach(e=>e.onclick=()=>{let t=ul.find(t=>t.id===e.dataset.topic);Z.topic=t.id,Z.isolated=!1,Z.layers=new Set(t.id===`floor`?[`soft`,`glands`]:[`bones`,`teeth`]),zd(Q.parts.find(e=>t.match.test(e.name)).id),t.id!==`dentition`&&(ff(`anatomy`),Z.topic=t.id,Wd()),_d?.view(`oblique`,!0)}),e.querySelectorAll(`[data-part]`).forEach(e=>e.onclick=()=>{ff(`anatomy`),zd(e.dataset.part)});return}let t=Q.parts.find(e=>e.id===Z.selected);if(!t){e.innerHTML=Ud(`Select a structure`,`Click the model or choose a named structure from the library.`);return}let n=ul.find(e=>e.id===Z.topic);if(kd(t)){e.innerHTML=Ud(X(ll(t)),`${ol[t.group].name} · schematic teaching geometry`,`Schematic anatomy`)+`<div class="detail-body">
      <div class="detail-actions"><button class="primary" id="detail-isolate">${hd(`expand`)} ${Z.isolated?`Restore`:`Inspect in 3D`}</button><button id="save">${Z.saved.has(t.id)?`✓ Saved`:`+ Save`}</button><button data-clear-selection>Clear selection</button></div>
      <h3>Overview</h3><p>${X(t.note)}</p>
      <div class="learning-note schematic-callout"><span>How this was made</span><p>BodyParts3D 4.0 contains no maxillary or mandibular division of the trigeminal nerve, no facial nerve, no external carotid branches, no parotid gland, no paranasal sinus, and no articular disc. This structure is drawn instead, with its course fitted to landmarks measured on this assembly's own meshes: the tooth apices, the mandibular and mental foramina, the maxilla, and the condyle. Caliber and course are representative of typical anatomy, not a segmentation and not a patient.</p></div>
      <h3>Explore the relationships</h3><p>Fade the surrounding layer with its slider in the layers panel to follow this structure through the jaws, or isolate it to see its whole course.</p>
      <p class="fine-print">Educational reference. Not for diagnosis, anesthesia planning, or surgical planning. Individual anatomy varies, and variation in these structures is common.</p></div>`,e.querySelector(`#detail-isolate`).onclick=pf,e.querySelector(`#save`).onclick=()=>{Z.saved.has(t.id)?Z.saved.delete(t.id):Z.saved.add(t.id),localStorage.setItem(`omf-saved`,JSON.stringify([...Z.saved])),Wd()},e.querySelectorAll(`[data-clear-selection]`).forEach(e=>e.onclick=Rd);return}e.innerHTML=Ud(X(ll(t)),`${ol[t.group].name} · ${t.conceptId}`)+`<div class="detail-body">
    <div class="detail-actions"><button class="primary" id="detail-isolate">${hd(`expand`)} ${Z.isolated?`Restore`:`Inspect in 3D`}</button><button id="save">${Z.saved.has(t.id)?`✓ Saved`:`+ Save`}</button><button id="hide-part">Hide</button><button data-clear-selection>Clear selection</button></div>
    ${n?`<h3>Overview</h3><p>${n.overview}</p><div class="learning-note"><span>Study focus</span><p>${[n.student,n.dentist,n.specialist].filter(Boolean).join(` `)}</p></div><h3>Explore the relationships</h3><p>Rotate the assembly, fade a layer with its slider, or isolate a structure to examine its surfaces.</p>${Hd(sl[n.source])}`:`<h3>Explore this structure</h3><p>This named surface mesh is part of the ${ol[t.group].name.toLowerCase()} layer. Compare its position with adjacent structures or isolate it for inspection.</p><div class="learning-note"><span>Reference identity</span><p>BodyParts3D mesh ${t.id}, mapped to ${t.conceptId}. Detailed clinical notes for this structure have not yet been authored.</p></div>`}
    ${tf(t)}
    <div class="related"><h3>Continue exploring</h3>${Q.parts.filter(e=>e.group===t.group&&e.id!==t.id).slice(0,3).map(e=>`<button data-part="${e.id}">${X(ll(e))}${hd(`arrow`)}</button>`).join(``)}</div><p class="fine-print">Adult reference anatomy. Individual form and relationships vary.</p></div>`,e.querySelector(`#detail-isolate`).onclick=pf,e.querySelector(`#hide-part`).onclick=()=>{Z.hidden.add(t.id),Z.isolated=!1,Rd(),Bd()};let r=e.querySelector(`#landmark`);r&&(r.onchange=()=>{Z.landmark=r.value||null,_d?.showLandmark(Z.landmark),Wd()}),e.querySelector(`#save`).onclick=()=>{Z.saved.has(t.id)?Z.saved.delete(t.id):Z.saved.add(t.id);try{localStorage.setItem(`omf-saved`,JSON.stringify([...Z.saved]))}catch{}Wd()},e.querySelectorAll(`[data-part]`).forEach(e=>e.onclick=()=>zd(e.dataset.part))}var Gd={left:[`L`,`R`,`#5b7f9c`],superior:[`S`,`I`,`#8a7fa8`],anterior:[`A`,`P`,`#9c7f5b`]},Kd=0;function qd(e){if(Kd++%3)return;let t=document.querySelector(`#orientation-axes`);if(!t)return;let n=[];for(let[t,[r,i,a]]of Object.entries(Gd)){let[o,s,c]=e[t]||[0,0,0];for(let e of[1,-1]){let t=[o*e*32,-s*e*32];n.push({depth:c*e,markup:`<line x1="0" y1="0" x2="${t[0].toFixed(1)}" y2="${t[1].toFixed(1)}" stroke="${a}" stroke-width="2.4" stroke-linecap="round" opacity="${e>0?1:.34}"/><text x="${(t[0]*1.32).toFixed(1)}" y="${(t[1]*1.32+3.6).toFixed(1)}" fill="${a}" font-size="11" font-weight="600" text-anchor="middle" opacity="${e>0?1:.42}">${e>0?r:i}</text>`})}}n.sort((e,t)=>e.depth-t.depth),t.innerHTML=n.map(e=>e.markup).join(``)}var Jd=[`bone`,`tooth`,`pdl`,`pulp`,`canal`,`sinus`,`appliance`];function Yd(){let e=document.querySelector(`#model-controls`),t=jl[Z.modelView],n=_d?.modelGroups?.(Z.modelView)||Jd;e.innerHTML=`<div class="model-choice">${Object.values(jl).map(e=>`<button data-model-view="${e.id}" class="${e.id===Z.modelView?`active`:``}">${e.name}</button>`).join(``)}</div>
    <p class="model-note">${X(t.note)}</p>
    <div class="model-layers">${Jd.filter(e=>n.includes(e)).map(e=>{let t=!Z.hiddenTissues.has(e),n=Math.round((Z.opacity.get(`model-${e}`)??1)*100);return`<div class="layer"><button class="layer-name" data-model-solo="${e}"><span class="layer-dot" style="background:${Al[e].color}"></span><span>${Al[e].name}</span></button><input type="checkbox" data-model-layer="${e}" ${t?`checked`:``} aria-label="Show ${Al[e].name}"><input class="layer-fade" type="range" min="15" max="100" value="${n}" data-model-opacity="${e}" aria-label="${Al[e].name} opacity"></div>`}).join(``)}</div>
    <p class="fine-print">${X(t.limits)}</p>
    <p class="fine-print model-credit">${X(t.caption)} · ${X(t.license)}. Redistributed as modeled, not registered onto this skull. <button id="model-sources">Sources and method</button></p>`,e.querySelectorAll(`[data-model-view]`).forEach(e=>{e.onclick=()=>{Z.modelView=e.dataset.modelView,Z.hiddenTissues=new Set,Yd(),$(),requestAnimationFrame(()=>_d?.view(`oblique`,!0))}}),e.querySelectorAll(`[data-model-layer]`).forEach(e=>{e.onchange=()=>{let t=e.dataset.modelLayer;e.checked?Z.hiddenTissues.delete(t):Z.hiddenTissues.add(t),$()}}),e.querySelectorAll(`[data-model-solo]`).forEach(e=>{e.onclick=()=>{let t=e.dataset.modelSolo,r=Z.hiddenTissues.size===n.length-1&&!Z.hiddenTissues.has(t);Z.hiddenTissues=new Set(r?[]:n.filter(e=>e!==t)),Yd(),$()}}),e.querySelectorAll(`[data-model-opacity]`).forEach(e=>{e.oninput=()=>{let t=Number(e.value)/100,n=`model-${e.dataset.modelOpacity}`;t>=1?Z.opacity.delete(n):Z.opacity.set(n,t),$()}}),e.querySelector(`#model-sources`).onclick=()=>gf()}function Xd(e){e.querySelectorAll(`[data-tissue3d]`).forEach(e=>{e.onclick=()=>{let t=e.dataset.tissue3d;Z.hiddenTissues.has(t)?Z.hiddenTissues.delete(t):Z.hiddenTissues.add(t),e.setAttribute(`aria-pressed`,String(!Z.hiddenTissues.has(t))),$()}})}function Zd(e){if(!e)return;for(let t of document.querySelectorAll(`[data-cut-axis]`)){let n=t.dataset.cutAxis,r=t.querySelector(`span`);r&&(r.textContent=e[n]),t.dataset.short=e.short?.[n]||e[n]}let t=document.querySelector(`.cut-controls .fine-print`);t&&(t.textContent=e.note)}function Qd(){let e=_d?.publishedTooth?.(),t=document.querySelector(`.tissue-3d-buttons`),n=document.querySelector(`#tissue-3d-status`);if(t){if(!e){document.querySelector(`#dental-3d-controls`)?.classList.remove(`published`),Zd(zl),t.innerHTML=xd(),Xd(t),n&&(n.textContent=bd);return}document.querySelector(`#dental-3d-controls`)?.classList.add(`published`),Zd(e.cuts),t.innerHTML=e.tissues.map(e=>`<button data-tissue3d="${e.id}" aria-pressed="${!Z.hiddenTissues.has(e.id)}">${e.name}</button>`).join(``),Xd(t),n&&(n.innerHTML=`${$d()}<strong>${X(e.note)}</strong><span>${X(e.limits)}</span><button id="tooth-model-sources">Sources and method</button>`),n.querySelector(`#tooth-model-sources`).onclick=()=>gf(),ef(n)}}function $d(){let e=Hl.filter(e=>_d?.publishedFor?.(Z.fdi,e.id));return e.length<2?``:`<span class="tooth-source"><span>Shown from</span><span class="tooth-source-pick">${e.map(e=>`<button data-tooth-source="${e.id}" class="${e.id===Z.toothSource?`active`:``}" title="${X(e.detail)}">${X(e.name)}</button>`).join(``)}</span></span>`}function ef(e){e.querySelectorAll(`[data-tooth-source]`).forEach(e=>{e.onclick=()=>{e.dataset.toothSource!==Z.toothSource&&(Z.toothSource=e.dataset.toothSource,Z.hiddenTissues.clear(),document.querySelectorAll(`[data-tissue3d]`).forEach(e=>e.setAttribute(`aria-pressed`,`true`)),$(),Qd(),requestAnimationFrame(()=>_d?.view(`oblique`,!0)))}})}function tf(e){let t=(_d?.landmarks()||[]).filter(t=>t.bone===e.id);if(!t.length)return``;let n=t.find(e=>e.id===Z.landmark);return`<div class="landmark-block"><h3>Landmarks on this bone</h3>
    <label class="landmark-pick"><span>Pin a named point</span><select id="landmark"><option value="">No landmark</option>${t.map(e=>`<option value="${e.id}" ${e.id===Z.landmark?`selected`:``}>${X(e.name)}</option>`).join(``)}</select></label>
    ${n?`<p class="landmark-method"><span>How this point was found</span>${X(n.method)}</p>`:``}
    <p class="fine-print">${t.length} points, each located by searching this mandible's own vertices rather than typed in; ${t.filter(e=>e.vertex).length} are a vertex of the mesh and the rest are composed from measured points, which is what each rule above says. Left and right are the patient's. They mark where a named feature falls on this mesh: they are not boundaries, and they are not clinically validated positions. The schematic nerves and vessels are fitted to these same anchors.</p></div>`}function nf(e){let t=$l(Z.fdi);eu(Q.parts,Z.fdi);let n=Z.age===`mixed`?[[16,55,54,53,12,11,21,22,63,64,65,26],[46,85,84,83,42,41,31,32,73,74,75,36]]:t.primary?[[55,54,53,52,51,61,62,63,64,65],[85,84,83,82,81,71,72,73,74,75]]:[[18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28],[48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38]];e.innerHTML=Ud(`Dental anatomy`,`Select a tooth, then zoom in or open its 3D cutaway.`,`Dental atlas`)+`<div class="dentition-switch">${[[`adult`,`Adult · 32`],[`child`,`Child · 20`],[`mixed`,`Mixed · example`]].map(([e,t])=>`<button data-dentition="${e}" class="${Z.age===e?`active`:``}">${t}</button>`).join(``)}</div><div class="dental-chart"><div class="chart-orientation"><span>Patient’s right</span><span>Patient’s left</span></div>${n.map((e,n)=>`<div class="tooth-row ${t.primary?`primary-row`:``}">${e.map(e=>`<button data-tooth="${e}" aria-label="FDI ${e}, ${$l(e).fullName}" aria-pressed="${e===Z.fdi}" class="${e===Z.fdi?`active`:``}" title="${$l(e).fullName}">${hd(`tooth`)}<span>${e}</span></button>`).join(``)}</div>${n===0?`<div class="arch-divider"><span>Upper</span><span>Lower</span></div>`:``}`).join(``)}<small>FDI notation · ${Z.age===`adult`?`28 source surfaces; 32 schematic tooth models`:`Schematic developmental dentition`}</small></div>
    <div class="tooth-heading"><span class="fdi-badge">${t.fdi}</span><div><h2>${t.name}</h2><p>${t.upper?`Maxillary`:`Mandibular`} ${t.right?`right`:`left`} · Universal #${t.universal}</p></div></div>
    <div class="dental-tabs">${[[`morphology`,`Tooth`],[`canals`,`Root canals`],[`tissues`,`Tissues`],[`perio`,`Gums`],[`clinical`,`Clinical`]].map(([e,t])=>`<button data-dental-tab="${e}" class="${Z.dentalTab===e?`active`:``}">${t}</button>`).join(``)}</div>
    <div class="detail-body"><button id="tooth-isolate" class="primary full-width">Open 3D tooth cutaway</button><button id="show-arches" class="full-width">Show ${Z.age===`adult`?`a whole mouth from one patient`:`the complete ${Z.age===`child`?`20-tooth`:`mixed`} arches`}</button>${Z.age===`adult`?`<button id="show-drawn-arches" class="full-width">Show the drawn 32-tooth arches</button>`:``}<label class="fine-print"><input id="auto-detail" type="checkbox" ${Z.autoDetail?`checked`:``}> Reveal internal anatomy when zooming into a tooth</label><p class="fine-print">3D tissues and root canals are schematic teaching models, not reconstructed from the external surface. ${t.primary?`Primary proportions and root divergence differ from permanent teeth.`:`Representative root and canal forms vary between patients.`}</p>
    ${rf(t)}
    <details class="references"><summary>References for this tooth</summary>${Yl.map(Hd).join(``)}</details></div>`,Z.selected||e.querySelectorAll(`[data-tooth]`).forEach(e=>{e.classList.remove(`active`),e.setAttribute(`aria-pressed`,`false`)}),e.querySelectorAll(`[data-tooth]`).forEach(t=>t.onclick=()=>{if(Z.selected&&Z.fdi===Number(t.dataset.tooth)){Rd();return}Z.fdi=Number(t.dataset.tooth);let n=eu(Q.parts,Z.fdi);Z.toothDetail||Z.arches||Z.age!==`adult`||!n?Id(Z.fdi):n&&(Z.selected=n.id,Z.layers.add(`teeth`),$(),Bd(),Z.isolated&&_d?.view(`oblique`,!0)),nf(e),uf()}),e.querySelectorAll(`[data-dentition]`).forEach(e=>e.onclick=()=>{Ld(e.dataset.dentition)}),e.querySelectorAll(`[data-dental-tab]`).forEach(t=>t.onclick=()=>{Z.dentalTab=t.dataset.dentalTab,nf(e),[`canals`,`tissues`,`perio`].includes(Z.dentalTab)&&Id()}),e.querySelector(`#tooth-isolate`).onclick=()=>Id(),e.querySelector(`#show-arches`).onclick=()=>{Z.archSource=`published`,Ld(Z.age)},e.querySelector(`#show-drawn-arches`)?.addEventListener(`click`,()=>{Z.archSource=`drawn`,Ld(Z.age)}),e.querySelector(`#auto-detail`).onchange=e=>{Z.autoDetail=e.target.checked,$()},e.querySelectorAll(`[data-open-mode]`).forEach(e=>e.onclick=()=>af(e.dataset.openMode))}function rf(e){let t=e=>e.map(([e,t])=>`<h3>${e}</h3><p>${t}</p>`).join(``);if(Z.dentalTab===`morphology`)return`<div class="tooth-facts"><div><small>Typical eruption</small><strong>${e.eruption} ${e.unit}</strong></div><div><small>Root pattern</small><strong>${e.roots}</strong></div></div>${e.primary?`<p class="fine-print">Typical shedding: ${e.shed} years.</p>`:``}<p class="fine-print">Eruption varies between individuals. These are typical patterns, not measurements of this mesh.</p><h3>Crown & root study</h3><p>${e.morphology}</p><h3>Orient the tooth</h3><dl>${tu.surfaces.map(([e,t])=>`<dt>${e}</dt><dd>${t}</dd>`).join(``)}</dl><h3>Identification check</h3><p>FDI ${e.fdi}: quadrant ${e.quadrant}, position ${e.position} from the midline. Universal notation: ${e.universal}.</p>`;if(Z.dentalTab===`canals`){let n=vu(e);return`<div class="tooth-facts"><div><small>Typical canals</small><strong>${n.canals}</strong></div><div><small>Root arrangement</small><strong>${n.roots.join(`, `)}</strong></div></div><h3>Pulp chamber & pathways</h3><p>${n.chamber}</p><div class="learning-note"><span>Variation to recognize</span><p>${n.variant}</p></div>${Hd(hu[n.source])}<button data-open-mode="canals" class="full-width">Open the canal explorer</button><h3>Internal anatomy vocabulary</h3>${t(bu)}${Hd(hu.standards)}${Hd(hu.cShape)}`}return Z.dentalTab===`tissues`?`<button data-open-mode="section" class="full-width">Explore the labeled tooth section</button><p class="fine-print">The interactive diagram shows tissue relationships in a generic single-rooted tooth. It is separate from the external 3D meshes.</p>${t(tu.tissues)}`:Z.dentalTab===`perio`?`<button data-open-mode="section" class="full-width">Explore the periodontium</button>${t(Cu)}<h3>Connect anatomy to examination</h3>${t(wu)}${xu.map(Hd).join(``)}`:`<p class="fine-print">How this tooth connects to each part of practice.</p>${t(nu(e))}`}function af(e){vd&&=(vd(),null),Z.mode=e;let t=e===`3d`||e===`models`;document.body.classList.toggle(`teaching`,!t),document.body.classList.toggle(`source-models`,e===`models`),document.querySelector(`#viewer`).hidden=!t,document.querySelector(`#teaching-view`).hidden=t,document.querySelectorAll(`[data-mode]`).forEach(t=>t.classList.toggle(`active`,t.dataset.mode===e)),!t&&pd()&&Pd(!1),e===`models`&&(Z.hiddenTissues=new Set,Yd(),$(),requestAnimationFrame(()=>_d?.view(`oblique`,!0))),document.querySelector(`#model-controls`).hidden=e!==`models`,uf(),Q&&$()}function of(e){let t=Vu.find(e=>e.id===Z.caries)||Vu[0],n=Hu[Z.filling]||Hu[0];vd&&=(vd(),null),e.innerHTML=`<div class="teaching-intro"><strong>Caries &amp; filling simulator</strong><span>Occlusal caries · Pick a depth, then walk the filling</span></div>
  <div class="stage-track" role="tablist" aria-label="Caries depth">${Vu.map((e,n)=>`<button role="tab" aria-selected="${e.id===t.id}" data-caries="${e.id}" class="${e.id===t.id?`active`:``}"><span class="stage-index">${n+1}</span><strong>${X(e.name)}</strong><small>${X(e.cue)}</small></button>`).join(``)}</div>
  <div class="caries-3d"><canvas id="caries-3d" style="width:100%;height:320px;display:block;touch-action:none;" aria-label="Interactive 3D molar with ${X(t.name)}. Drag to rotate."></canvas></div>
  <div class="tissue-explanation"><label><input id="caries-section" type="checkbox" ${Z.cariesSection?`checked`:``}> Section view — cut the crown open to see lesion depth against the pulp</label><p class="fine-print" style="margin:.4em 0 0">Drag to rotate · Schematic upper molar, sectioned · Not to scale</p></div>
  <div class="stage-explanation" role="status"><strong>${X(t.name)}</strong><p><strong>Symptoms:</strong> ${X(t.symptom)}</p><p><strong>Diagnosis:</strong> ${X(t.diagnosis)}</p><p><strong>Treatment:</strong> ${X(t.treatment)}</p></div>
  ${t.restorable?`<div class="detail-body"><h3>Filling walkthrough</h3><div class="stage-track" role="tablist" aria-label="Filling steps">${Hu.map((e,t)=>`<button role="tab" aria-selected="${t===Z.filling}" data-filling="${t}" class="${t===Z.filling?`active`:``}"><span class="stage-index">${t+1}</span><strong>${X(e.name)}</strong></button>`).join(``)}</div><div class="learning-note"><strong>Step ${Z.filling+1}: ${X(n.name)}</strong><p>${X(n.detail)}</p></div><div><button class="primary" id="caries-prev" ${Z.filling===0?`disabled`:``}>Previous step</button> <button class="primary" id="caries-next" ${Z.filling===Hu.length-1?`disabled`:``}>Next step</button></div></div>`:t.id===`sound`?`<p class="fine-print">No lesion — prevention only, nothing to drill.</p>`:`<div class="detail-body"><div class="learning-note"><strong>Beyond a filling.</strong><p>Once caries reaches the pulp, restoration alone cannot heal it. Study the internal anatomy this tooth would need treated.</p></div><button data-open-mode="canals" class="full-width">Open the canal explorer</button></div>`}
  <div class="detail-body"><p class="fine-print">Schematic only — depths, symptoms, and treatments are typical patterns. Nothing here diagnoses or plans a real case.</p><h3>Sources</h3>${Bu.map(Hd).join(``)}</div>`,e.querySelectorAll(`[data-caries]`).forEach(t=>t.onclick=()=>{Z.caries=t.dataset.caries,Z.filling=0,uf(),e.scrollTop=0}),e.querySelectorAll(`[data-filling]`).forEach(e=>e.onclick=()=>{Z.filling=Number(e.dataset.filling),uf()});let r=e.querySelector(`#caries-prev`),i=e.querySelector(`#caries-next`);r&&(r.onclick=()=>{Z.filling=Math.max(0,Z.filling-1),uf()}),i&&(i.onclick=()=>{Z.filling=Math.min(Hu.length-1,Z.filling+1),uf()}),e.querySelectorAll(`[data-open-mode]`).forEach(e=>e.onclick=()=>af(e.dataset.openMode));let a=e.querySelector(`#caries-section`);a&&(a.onchange=e=>{Z.cariesSection=e.target.checked,uf()});let o=e.querySelector(`#caries-3d`);if(o)try{vd=nd(o,{stageId:t.id,step:Z.filling,section:Z.cariesSection})}catch{vd=null,o.outerHTML=Ju(t.id,Z.filling)}}function sf(e){let t=id.find(e=>e.id===Z.impaction)||id[1],n=cd.find(e=>e.id===Z.bitewing)||cd[0];e.innerHTML=`<div class="teaching-intro"><strong>Impaction &amp; X-ray</strong><span>Third molars · Winter angulation and bitewing reading</span></div>
  <div class="detail-body"><h3>Third-molar angulation (Winter)</h3><div class="stage-track" role="tablist" aria-label="Winter angulation">${id.map((e,n)=>`<button role="tab" aria-selected="${e.id===t.id}" data-impaction="${e.id}" class="${e.id===t.id?`active`:``}"><span class="stage-index">${n+1}</span><strong>${X(e.name)}</strong><small>${X(e.cue)}</small></button>`).join(``)}</div></div>
  ${od(t.id)}
  <div class="stage-explanation" role="status"><strong>${X(t.name)} impaction</strong><p><strong>Meaning:</strong> ${X(t.meaning)}</p><p><strong>Management:</strong> ${X(t.management)}</p><p class="fine-print">Lower third molars have no mesh in this atlas. Classification is a planning concept, not a surgical plan.</p></div>
  <div class="detail-body"><h3>Bitewing reading</h3><div class="stage-track" role="tablist" aria-label="Bitewing cases">${cd.map((e,t)=>`<button role="tab" aria-selected="${e.id===n.id}" data-bitewing="${e.id}" class="${e.id===n.id?`active`:``}"><span class="stage-index">${t+1}</span><strong>${X(e.name)}</strong><small>${X(e.cue)}</small></button>`).join(``)}</div></div>
  ${ud(n.id,Z.bwLabels)}
  <div class="stage-explanation" role="status"><strong>${X(n.name)}</strong><p><strong>Finding:</strong> ${X(n.finding)}</p><p><strong>Interpretation:</strong> ${X(n.interpretation)}</p><label><input id="bw-labels" type="checkbox" ${Z.bwLabels?`checked`:``}> Show anatomy labels</label></div>
  <div class="detail-body"><p class="fine-print">Schematic teaching films — never a patient radiograph. Depth and disease are confirmed clinically.</p><h3>Sources</h3>${rd.map(Hd).join(``)}${sd.map(Hd).join(``)}</div>`,e.querySelectorAll(`[data-impaction]`).forEach(e=>e.onclick=()=>{Z.impaction=e.dataset.impaction,uf()}),e.querySelectorAll(`[data-bitewing]`).forEach(e=>e.onclick=()=>{Z.bitewing=e.dataset.bitewing,uf()});let r=e.querySelector(`#bw-labels`);r&&(r.onchange=e=>{Z.bwLabels=e.target.checked,uf()})}function cf(e){e.innerHTML=`<div class="teaching-intro"><strong>External 3D references</strong><span>Third-party viewers · Load only when you ask</span></div>
  <div class="detail-body"><div class="learning-note"><strong>Leaving offline mode.</strong><p>These viewers stream from Sketchfab and need internet. Each model is third-party teaching content under its own license, shown here instead of the structures this atlas does not contain — not registered onto this skull and not covered by this project's validation.</p></div></div>
  ${dd.map(e=>`<div class="detail-body"><h3>${X(e.title)}</h3>${fd.filter(t=>t.group===e.id).map(e=>`<div class="external-card"><h3>${X(e.title)}</h3><p>${X(e.covers)}</p><p class="fine-print">By ${X(e.author)} · <a href="${e.page}" target="_blank" rel="noreferrer">Model page</a> · License: ${X(e.license)}</p><p class="fine-print">${X(e.note)}</p>${Z.externalLoaded.has(e.id)?`<iframe title="${X(e.title)} 3D viewer on Sketchfab" src="${e.embed}" style="width:100%;height:360px;border:0;border-radius:8px;" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen mozallowfullscreen="true" webkitallowfullscreen="true" loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>`:`<button class="primary" data-external="${e.id}">Load 3D viewer</button>`}</div>`).join(``)}</div>`).join(``)}`,e.querySelectorAll(`[data-external]`).forEach(e=>e.onclick=()=>{Z.externalLoaded.add(e.dataset.external),uf()})}function lf(e){let t=Pu.find(e=>e.id===Z.stage)||Pu[2],n=Lu[t.id]||[];e.innerHTML=`<div class="teaching-intro"><strong>How a tooth develops</strong><span>Odontogenesis · Select a stage to follow it through</span></div>
  <div class="stage-track" role="tablist" aria-label="Stages of tooth development">${Pu.map((e,n)=>`<button role="tab" aria-selected="${e.id===t.id}" data-stage="${e.id}" class="${e.id===t.id?`active`:``}"><span class="stage-index">${n+1}</span><strong>${X(e.name)}</strong><small>${X(e.when)}</small></button>`).join(``)}</div>
  ${zu(t.id)}
  <div class="stage-explanation" role="status"><strong>${X(t.name)}</strong><p>${X(t.summary)}</p><p>${X(t.detail)}</p><p class="fine-print">Derived from: ${X(t.origin)}.</p></div>
  ${n.length?`<div class="detail-body stage-faults"><h3>What goes wrong at this stage</h3>${n.map(([e,t])=>`<div class="fault"><strong>${X(e)}</strong><p>${X(t)}</p></div>`).join(``)}</div>`:``}
  <div class="detail-body"><h3>Where each tissue comes from</h3><div class="origin-table" role="table">${Fu.map(([e,t,n])=>`<div role="row"><span role="cell"><strong>${X(e)}</strong></span><span role="cell" class="germ-layer">${X(t)}</span><span role="cell">${X(n)}</span></div>`).join(``)}</div>
  <h3>Chronology</h3><p class="fine-print">Population ranges as usually taught. Individual timing varies widely, and a single child is not late because a tooth is outside a range.</p>
  ${Iu.map(e=>`<h4 class="chronology-title">${X(e.dentition)} dentition</h4><div class="chronology" role="table"><div role="row" class="chronology-head">${e.columns.map(e=>`<span role="columnheader">${X(e)}</span>`).join(``)}</div>${e.rows.map(e=>`<div role="row">${e.map((e,t)=>`<span role="cell"${t===0?` class="chronology-tooth"`:``}>${X(e)}</span>`).join(``)}</div>`).join(``)}</div>`).join(``)}
  <h3>Sources</h3>${Ru.map(Hd).join(``)}</div>`,e.querySelectorAll(`[data-stage]`).forEach(t=>t.onclick=()=>{Z.stage=t.dataset.stage,uf(),e.scrollTop=0})}function uf(){if(Z.mode===`3d`)return;let e=document.querySelector(`#teaching-view`);if(Z.mode===`section`){let t=Su.find(e=>e.id===Z.tissue);e.innerHTML=`<div class="teaching-intro"><strong>The tooth and its supporting tissues</strong><span>Teaching diagram · Select a tissue to explore</span></div>${Tu(Z.tissue,Z.tissueLayers)}<div class="tissue-controls">${Su.map(e=>`<button data-select-tissue="${e.id}" class="${e.id===Z.tissue?`active`:``}"><span style="background:${e.color}"></span>${e.name}</button>`).join(``)}</div><div class="tissue-explanation" role="status"><strong>${t.name}</strong><p>${t.text}</p><label><input id="tissue-visible" type="checkbox" ${Z.tissueLayers.has(t.id)?`checked`:``}> Show this tissue in the section</label></div>`,e.querySelectorAll(`[data-select-tissue], [data-tissue]`).forEach(e=>e.onclick=()=>{Z.tissue=e.dataset.selectTissue||e.dataset.tissue,uf()}),e.querySelector(`#tissue-visible`).onchange=e=>{e.target.checked?Z.tissueLayers.add(t.id):Z.tissueLayers.delete(t.id),uf()};return}if(Z.mode===`development`)return lf(e);if(Z.mode===`caries`)return of(e);if(Z.mode===`surgery`)return sf(e);if(Z.mode===`external`)return cf(e);let t=$l(Z.fdi),n=vu(t),r=yu[Z.pattern],i=n.map.length===1?[[150,110]]:n.map.length===2?[[150,65],[150,160]]:n.map.length===3?[[92,70],[92,150],[210,110]]:[[80,65],[110,110],[210,70],[165,175]],a=t.position>=6;e.innerHTML=`<div class="teaching-intro"><strong>FDI ${t.fdi} · ${t.fullName}</strong><span>Conceptual canal map · Not an access preparation guide</span></div><div class="canal-workbench"><div class="canal-map"><h3>Example canal arrangement</h3>${n.map.length?`<svg viewBox="0 0 300 240" role="img" aria-label="Conceptual canal arrangement: ${n.map.join(`, `)}"><path d="M50 45Q150 5 250 45Q285 110 250 185Q150 225 50 185Q15 110 50 45Z" fill="#e6cc98" stroke="#bcab86" stroke-width="2"/><path d="M80 67Q150 35 220 67Q250 110 220 163Q150 195 80 163Q50 110 80 67Z" fill="#b77f76" opacity=".2"/>${n.map.map((e,t)=>`<circle cx="${i[t][0]}" cy="${i[t][1]}" r="10" fill="#a34454"/><text x="${i[t][0]+15}" y="${i[t][1]+5}" font-size="13" fill="#4c5663">${e}</text>`).join(``)}<text x="150" y="20" text-anchor="middle" font-size="10" fill="#708897">Buccal</text><text x="150" y="233" text-anchor="middle" font-size="10" fill="#708897">${t.upper?`Palatal`:`Lingual`}</text>${a?`<text x="13" y="115" font-size="9" fill="#708897">M</text><text x="278" y="115" font-size="9" fill="#708897">D</text>`:``}</svg>`:`<p class="empty">No fixed canal map is provided for this tooth. Study the anatomy notes below.</p>`}<p>${n.chamber}</p><small>B: buccal · L: lingual · M: mesial · D: distal · P: palatal</small></div><div class="pattern-map"><h3>${r.name} <span>${r.sequence}</span></h3><svg viewBox="0 0 180 210" role="img" aria-label="${r.name}: ${r.description}"><path d="M35 12Q90 0 145 12L133 168Q120 205 90 207Q60 205 47 168Z" fill="#e6cc98" stroke="#bcab86" stroke-width="1"/><g fill="none" stroke="#ad4b5c" stroke-width="7" stroke-linecap="round">${r.paths.map(e=>`<path d="${e}"/>`).join(``)}</g></svg><p>${r.description}</p></div></div><div class="pattern-controls" aria-label="Explore Vertucci canal configurations">${yu.map((e,t)=>`<button data-pattern="${t}" class="${Z.pattern===t?`active`:``}">${e.name}<small>${e.sequence}</small></button>`).join(``)}</div><div class="tissue-explanation"><strong>Trace from the chamber to the canal exits.</strong><p>Vertucci types describe pathways within a root. They do not predict the selected tooth’s anatomy, and they do not capture every isthmus, branch, or complex configuration.</p>${Hd([`Vertucci (1984): root canal anatomy`,`https://pubmed.ncbi.nlm.nih.gov/6595621/`])}${Hd(hu[n.source])}</div>`,e.querySelectorAll(`[data-pattern]`).forEach(e=>e.onclick=()=>{Z.pattern=Number(e.dataset.pattern),uf()})}function df(e){if(Z.quiz>=dl.length){let t=Z.answers.filter((e,t)=>e===dl[t].answer).length;e.innerHTML=Ud(`Session complete.`,`Review what you learned, then explore the anatomy again.`,`Self-test`)+`<div class="detail-body"><div class="score">${t}<span> / ${dl.length}</span></div>${dl.map((e,t)=>`<div class="quiz-review"><strong>${Z.answers[t]===e.answer?`✓`:`×`} ${e.prompt}</strong><p>${e.why}</p></div>`).join(``)}<button class="primary" id="restart">Try again</button></div>`,e.querySelector(`#restart`).onclick=()=>{Z.quiz=0,Z.answers=[],df(e)};return}let t=dl[Z.quiz],n=Z.answers[Z.quiz]!==void 0;e.innerHTML=Ud(`Put anatomy into practice.`,`Six questions. Immediate explanations.`,`Self-test`)+`<div class="detail-body"><div class="quiz-progress"><span>Question ${Z.quiz+1} of ${dl.length}</span><progress value="${Z.quiz}" max="${dl.length}"></progress></div><h2 class="question">${t.prompt}</h2><div class="answers">${t.choices.map((e,r)=>`<button data-answer="${r}" ${n?`disabled`:``} class="${n&&r===t.answer?`correct`:n&&r===Z.answers[Z.quiz]?`incorrect`:``}"><span>${String.fromCharCode(65+r)}</span>${e}</button>`).join(``)}</div>${n?`<div role="status" class="learning-note"><strong>${Z.answers[Z.quiz]===t.answer?`Correct.`:`Not quite.`}</strong><p>${t.why}</p>${Hd(sl[ul.find(e=>e.id===t.topic).source])}</div><button class="primary full-width" id="next">${Z.quiz===dl.length-1?`See results`:`Next question`}</button>`:`<p class="fine-print">Choose one answer to reveal the explanation.</p>`}</div>`,e.querySelectorAll(`[data-answer]`).forEach(t=>t.onclick=()=>{Z.answers[Z.quiz]=Number(t.dataset.answer),df(e)}),n&&(e.querySelector(`#next`).onclick=()=>{Z.quiz++,df(e)})}function ff(e){if(Z.tab=e,e!==`dental`&&(Z.toothDetail=!1),e===`anatomy`&&(Z.arches=!1,document.querySelector(`#source-caption`).textContent=`BodyParts3D 4.0 · Adult reference`,Q&&Bd()),Pd(e!==`anatomy`||!!Z.selected),document.querySelector(`#mode-bar`).hidden=e!==`dental`,document.body.classList.toggle(`dental-stage`,e===`dental`),e===`dental`&&_d?.prefetchModels?.(Z.toothSource),e!==`dental`&&af(`3d`),document.querySelectorAll(`[data-tab]`).forEach(t=>{t.classList.toggle(`active`,t.dataset.tab===e),t.setAttribute(`aria-current`,t.dataset.tab===e?`page`:`false`)}),document.querySelector(`#stage-title`).textContent=e===`dental`?`Tooth anatomy`:e===`quiz`?`Learn. Explore. Recall.`:`Head & neck`,e===`dental`&&Q){let e=eu(Q.parts,Z.fdi);e&&(Z.selected=e.id,Z.layers.add(`teeth`),$())}Q&&Wd(),Q&&uf()}function pf(){if(Z.toothDetail){mf();return}if(Z.arches||Z.age!==`adult`){Id();return}Z.isolated=!Z.isolated,$(),_d?.view(`oblique`,Z.isolated),Wd()}function mf(){Z.toothDetail=!1,Z.perioFocus=!1,Z.isolated=!1,$(),requestAnimationFrame(()=>requestAnimationFrame(()=>_d?.view(`oblique`,Z.arches||Z.age!==`adult`)))}function hf(){let e=Cd();document.querySelector(`#modal-content`).innerHTML=`<h2>Privacy</h2>
  <p>This atlas is a static site. It has no accounts, no login, and no server that stores anything about you. The anatomy is delivered as files and rendered in your browser.</p>
  <h3>What is stored on your device</h3><p>Your theme, your saved structures, and your answer to the question below are kept in this browser's local storage. They never leave your device, and clearing your browser data removes them.</p>
  <h3>Analytics</h3><p>Google Analytics is loaded on every visit, but under Google's consent mode it starts switched off: it stores nothing, sets no cookies, and records no visit until you accept. Accepting turns on visit counting only. Advertising and personalization are refused whether or not you accept, and IP addresses are anonymized. Declining after having accepted switches it back off and deletes the cookies it set. You can change your answer at any time.</p><p class="fine-print">Because the tag itself loads on every visit, your browser does contact Google even before you choose, which is how Google's own consent mode works. If you would rather nothing reached Google at all, a content blocker will stop it and the atlas will still work.</p>
  <p class="consent-state">Your current choice: <strong>${e===`granted`?`analytics accepted`:e===`denied`?`analytics declined`:`not answered yet`}</strong></p>
  <div class="detail-actions"><button id="privacy-accept" class="primary">Accept analytics</button><button id="privacy-decline">Decline analytics</button></div>
  <h3>Content</h3><p>Anatomy geometry comes from BodyParts3D under the licenses recorded in the credits. The schematic structures and teaching diagrams are original. This is an educational reference and is not for diagnosis or treatment planning.</p>`;let t=document.querySelector(`#modal`);t.querySelector(`#privacy-accept`).onclick=()=>{Dd(`granted`),t.close()},t.querySelector(`#privacy-decline`).onclick=()=>{Dd(`denied`),t.close()},t.showModal()}function gf(){let e=_d?.modelManifest?.()?.sources;document.querySelector(`#modal-content`).innerHTML=`<h2>Published dental models</h2>
  <p>Four datasets are redistributed here as their authors made them. None is drawn by this project, none is segmented by this project, and none is registered onto the head assembly, because a position on this skull is not something any of them carries.</p>
  <p><strong>They are not under the same terms.</strong> Two are CC BY 4.0. Open-Full-Jaw is CC BY-NC-SA 4.0: not for commercial use, and anything derived from it carries the same terms. ToothFairy3 is CC BY-SA 4.0, which binds derivatives the same way but allows commercial use. Those two are also the ones that are real people rather than models, one patient each, shown here as teaching material and not as diagnostic imaging.</p>
  ${e?Object.entries(e).map(([e,t])=>`<h3>${X(t.title)}</h3>
      <p>${X(t.authors)}, ${t.year}. <a href="https://doi.org/${t.doi}" target="_blank" rel="noreferrer">doi:${t.doi}</a>${t.article?` · study: <a href="https://doi.org/${t.article}" target="_blank" rel="noreferrer">doi:${t.article}</a>`:``} · <a href="${t.licenseUrl}" target="_blank" rel="noreferrer">${X(t.license)}</a>${t.patient?` · ${X(t.patient)}`:``}</p>
      <p><strong>What was done to it here.</strong> ${X(t.processing)}${t.units?` ${X(t.units)}`:``}</p>
      ${t.derivation?`<p><strong>Where the shape came from.</strong> ${X(t.derivation)}</p>`:``}
      <p><strong>The ligament.</strong> ${X(t.pdlModel)}</p>
      <p><strong>What it cannot show.</strong> ${X(t.limits)}</p>`).join(``):`<p>The models have not been loaded yet.</p>`}
  <h3>Why they are separate</h3><p>These are different jaws, made by different groups for different studies, and no two of them are ever shown in one frame. Taking a pulp cavity out of one and a crown out of another would be inventing anatomy rather than showing it. The rest of the 3D dental views in this atlas are procedural teaching geometry built by this project and are labeled as such wherever they appear.</p>`,document.querySelector(`#modal`).showModal()}async function _f(e,t){let n=document.querySelector(`#modal-content`);n.innerHTML=`<h2>${X(t)}</h2><p class="fine-print">Loading…</p>`,document.querySelector(`#modal`).showModal();try{let r=await fetch(e);if(!r.ok)throw Error(`HTTP ${r.status}`);n.innerHTML=`<h2>${X(t)}</h2><pre style="white-space:pre-wrap;font-size:12px;">${X(await r.text())}</pre>`}catch{n.innerHTML=`<h2>${X(t)}</h2><p>That file could not be loaded. It ships with the app at ${X(e)}.</p>`}}function vf(){document.querySelector(`#modal-content`).innerHTML=`<h2>Source anatomy and teaching models</h2>
  <p>The adult explorer contains ${Q.parts.filter(e=>!kd(e)).length} BodyParts3D meshes cropped to the head and neck, plus ${Q.parts.filter(kd).length} schematic structures the source dataset does not contain. Colors identify systems, not natural tissue colors. Cut ends at the lower neck remain open.</p>
  <h3>Schematic oral and maxillofacial structures</h3><p>BodyParts3D 4.0 has no maxillary or mandibular division of the trigeminal nerve, no facial nerve, no external carotid artery or any of its branches, no parotid gland, no facial vein, no paranasal sinus, and no temporomandibular articular disc. Its entire nerve set is 55 orbital concepts and its arteries are intracranial. For an oral and maxillofacial atlas those absences cover most of the subject, so those structures are drawn instead. Their courses are fitted at run time to landmarks measured on this assembly: the root apices of the 28 source teeth, the mandibular and mental foramina found on the mandible mesh, the maxilla, the palatine bone, the condyle, and the carotid bifurcation. They are teaching geometry, not segmentation, and they are labeled as schematic wherever they are named. Turn them off with the switch above the structure library.</p>
  <h3>Still absent</h3><p>The glossopharyngeal, vagus, accessory, and hypoglossal nerves, the chorda tympani, the pterygopalatine, submandibular, and otic ganglia, the palatine tonsils, the lymph nodes of the neck, and the frontal, ethmoid, and sphenoid sinuses are neither in the source nor drawn.</p>
  <h3>Available systems</h3><p>${Object.entries(ol).filter(([e])=>Q.parts.some(t=>t.group===e)).map(([,e])=>e.name).join(`, `)}.</p>
  <h3>Facial muscles</h3><p>Forty-seven authentic facial and masticatory muscle meshes from BodyParts3D 3.0 supplement the 4.0 head, including masseter, temporalis, pterygoids, orbicularis oris and orbicularis oculi. A shared bone-based registration aligns the releases; held-out bone surface RMS mismatch is 0.26 mm. This is an educational cross-version assembly, not a clinically validated model. The supplemental meshes retain CC BY-SA 2.1 Japan licensing.</p>
  <h3>What the source does not contain</h3><p>This is not every anatomical structure. Parotid glands, facial and external jugular veins, and segmented dental internals remain absent. The vein layer contains the two internal jugular vein segments. See the model coverage report for counts and exclusions.</p>
  <h3>Child and adult dentition</h3><p>The adult source has 28 permanent external tooth surfaces. Separate procedural teaching models provide all 32 permanent teeth, 20 primary teeth, and a representative 24-tooth mixed dentition. Child mode does not reuse a scaled adult skull. Pediatric craniofacial growth, developing tooth buds and root resorption are not modeled.</p>
  <h3>Zoom-to-inspect tooth anatomy</h3><p>Zooming into a selected tooth opens rotatable 3D teaching geometry with enamel, dentin, pulp and root canals, cementum, periodontal ligament, alveolar bone and gingiva. Internal structures are not derived from the source surface. Roots are spread in the section plane for inspection; proportions are illustrative and tissue thickness is exaggerated. Canal variations are explained separately, not all built into one representative tooth.</p>
  <h3>Resolution</h3><p>Assembly geometry is optimized for the browser. Where available, original archive meshes load on selection to provide increased surface detail. Original archive resolution is still a reduced educational dataset, not patient imaging.</p>
  <h3>Clinical sources</h3>${[...Object.values(sl),...Yl,...Object.values(hu),...xu,[`AAPD: developing dentition`,`https://www.aapd.org/globalassets/media/policies_guidelines/bp_developdentition.pdf`],[`Primary tooth anatomy`,`https://www.ncbi.nlm.nih.gov/books/NBK573074/`]].map(Hd).join(``)}
  <h3>Attribution</h3><p>BodyParts3D © The Database Center for Life Science, CC BY 4.0. Geometry adapted from <a href="https://github.com/ashemag/human-atlas" target="_blank" rel="noreferrer">Human Atlas by ashemag</a> and the official OBJ archive. <button id="full-attribution">Full attribution</button>.</p>
  <p><strong>The published dental models are separate and are not all CC BY 4.0.</strong> Two of the four bind anything derived from them to their own terms, and one of those also forbids commercial use. <button id="coverage-model-sources">Their sources, methods and licenses</button> · <button id="dental-attribution">Dental attribution file</button>.</p>
  <p>Educational use only. Independent specialist editorial review remains necessary.</p>`,document.querySelector(`#coverage-model-sources`).onclick=()=>gf(),document.querySelector(`#full-attribution`).onclick=()=>_f(`/ATTRIBUTION.md`,`Full attribution`),document.querySelector(`#dental-attribution`).onclick=()=>_f(`/atlas/models/dental/ATTRIBUTION.md`,`Dental attribution`),document.querySelector(`#modal`).showModal()}document.querySelectorAll(`[data-tab]`).forEach(e=>e.onclick=()=>{e.dataset.tab===`anatomy`?(Z.age=`adult`,document.querySelector(`#age`).value=`adult`,ff(`anatomy`),_d?.view()):ff(e.dataset.tab)}),document.querySelector(`#age`).onchange=e=>{Q&&Ld(e.target.value)},document.querySelector(`#toggle-details`).onclick=()=>Pd(!document.body.classList.contains(`details-open`)),document.querySelector(`#close-inspector`).onclick=()=>Pd(!1),document.querySelector(`#exit-tooth`).onclick=mf,document.querySelector(`#cutaway`).onchange=e=>{Z.cutaway=e.target.checked,$()},document.querySelector(`#section-depth`).oninput=e=>{document.querySelector(`#section-depth-out`).value=`${e.target.value}%`,Z.cutPosition=Number(e.target.value),Z.sectionDepth=(Number(e.target.value)-50)*8e-5,$()},document.querySelectorAll(`[data-cut-axis]`).forEach(e=>{e.onclick=()=>{Z.cutAxis=e.dataset.cutAxis,document.querySelectorAll(`[data-cut-axis]`).forEach(t=>t.classList.toggle(`active`,t===e)),Z.cutaway||(Z.cutaway=!0,document.querySelector(`#cutaway`).checked=!0),$()}});for(let[e,t,n]of[[`#cut-tilt`,`cutTilt`,`°`],[`#cut-rotate`,`cutRotate`,`°`]]){let r=document.querySelector(e);r.oninput=()=>{Z[t]=Number(r.value),document.querySelector(`${e}-out`).value=`${r.value}${n}`,$()}}document.querySelector(`#cut-flip`).onclick=()=>{Z.cutFlip=!Z.cutFlip,document.querySelector(`#cut-flip`).setAttribute(`aria-pressed`,String(Z.cutFlip)),$()},document.querySelectorAll(`.tool-tabs [data-tool]`).forEach(e=>{e.onclick=()=>{document.querySelector(`#dental-3d-controls`).dataset.tool=e.dataset.tool,document.body.dataset.tool=e.dataset.tool,document.querySelectorAll(`.tool-tabs [data-tool]`).forEach(t=>t.classList.toggle(`active`,t===e))}}),document.querySelector(`#cut-face`).onclick=()=>_d?.faceCut(),document.querySelector(`#cut-whole`).onclick=()=>_d?.view(`oblique`,!0),document.querySelectorAll(`[data-tissue3d]`).forEach(e=>e.onclick=()=>{let t=e.dataset.tissue3d;Z.hiddenTissues.has(t)?Z.hiddenTissues.delete(t):Z.hiddenTissues.add(t),e.setAttribute(`aria-pressed`,String(!Z.hiddenTissues.has(t))),document.querySelector(`#tissue-3d-status`).textContent=`${e.textContent} ${Z.hiddenTissues.has(t)?`hidden`:`visible`}. Teaching geometry; root spread is flattened for inspection.`,$()}),document.querySelectorAll(`[data-mode]`).forEach(e=>e.onclick=()=>af(e.dataset.mode)),document.querySelector(`#mobile-library`).onclick=e=>{let t=document.querySelector(`.sidebar`).classList.toggle(`expanded`);e.currentTarget.setAttribute(`aria-expanded`,String(t))};var yf=()=>{document.querySelector(`.sidebar`).classList.remove(`expanded`),document.querySelector(`#mobile-library`).setAttribute(`aria-expanded`,`false`)},bf=e=>{document.body.classList.toggle(`separating`,e),document.querySelector(`#dock-switch`).setAttribute(`aria-pressed`,String(e))};document.querySelector(`#dock-switch`).onclick=()=>bf(!document.body.classList.contains(`separating`)),document.querySelector(`#search`).oninput=e=>{Z.query=e.target.value,Q&&Bd()},document.querySelectorAll(`[data-view]`).forEach(e=>e.onclick=()=>{_d?.view(e.dataset.view,Z.isolated||Z.toothDetail||Z.arches||Z.age!==`adult`),document.querySelectorAll(`[data-view]`).forEach(t=>t.classList.toggle(`active`,t===e))}),document.querySelector(`#zoom-in`).onclick=()=>_d?.zoom(.8),document.querySelector(`#zoom-out`).onclick=()=>_d?.zoom(1.25),document.querySelector(`#fit`).onclick=()=>_d?.view(`oblique`,!0),document.querySelector(`#isolate`).onclick=()=>{Q&&pf()},document.querySelector(`#reset`).onclick=()=>{Q&&(Z.layers=new Set(gd),Z.schematic=!0,Z.age=`adult`,Z.arches=!1,Z.toothDetail=!1,document.querySelector(`#age`).value=`adult`,document.querySelector(`#source-caption`).textContent=`BodyParts3D 4.0 · Adult reference`,Z.isolated=!1,Z.explode=0,Z.opacity.clear(),Z.hidden.clear(),Z.landmark=null,_d?.showLandmark(null),Z.selected=`FJ3289`,Z.topic=`mandible`,Z.query=``,document.querySelector(`#search`).value=``,ff(`anatomy`),$(),Bd(),_d?.view())},document.querySelector(`#coverage`).onclick=document.querySelector(`#credits`).onclick=()=>{Q&&vf()},document.querySelector(`#consent-accept`).onclick=()=>Dd(`granted`),document.querySelector(`#consent-decline`).onclick=()=>Dd(`denied`),document.querySelector(`#privacy`).onclick=()=>hf(),Cd()===null&&Ed(!0),document.querySelector(`#close-modal`).onclick=()=>document.querySelector(`#modal`).close(),document.addEventListener(`click`,e=>{e.target.closest(`[data-clear-selection]`)&&Q&&Rd()}),document.addEventListener(`keydown`,e=>{e.key===`Escape`&&Q&&!document.querySelector(`#modal`).open&&Rd(),e.key===`/`&&![`INPUT`,`SELECT`,`TEXTAREA`].includes(document.activeElement.tagName)&&(e.preventDefault(),document.querySelector(`#search`).focus())});try{let e=await fetch(`/atlas/models/atlas.json`);if(!e.ok)throw Error(`The anatomy index could not be loaded.`);Q=await e.json();let t=await fetch(`/atlas/models/facial/atlas.json`);if(!t.ok)throw Error(`The facial muscle index could not be loaded.`);let n=await t.json();Q.parts.push(...n.parts),Bd(),Wd(),Pd(Fd.matches);let r=document.querySelector(`#explode`);r.oninput=()=>Vd(Number(r.value)),document.querySelector(`#reassemble-dock`).onclick=()=>{Vd(0),_d?.view(`oblique`,!0)},_d=await mu(document.querySelector(`#viewer`),Q,{onSelect:zd,onReady:()=>{document.querySelector(`#load-status`).hidden=!0},onProgress:e=>{let t=document.querySelector(`#load-bar`);t&&(t.style.width=`${e}%`);let n=document.querySelector(`#load-detail`);n&&(n.textContent=e<100?`${e}% · Loading the head and neck assembly`:`Building the anatomy`)},onDetail:Id,onToothSelect:e=>Id(e),onExitDetail:mf,onExplode:Vd,onHover:jd,onOrient:qd,onModelsReady:()=>{Z.mode===`models`&&Yd(),$(),Z.toothDetail&&Qd()},onPartsChanged:({failed:e,message:t})=>{e&&(document.querySelector(`#load-status`).hidden=!1,document.querySelector(`#load-status`).textContent=`Facial and masticatory muscles unavailable. ${t}`),Bd(),$()}}),$(),Wd()}catch(e){let t=document.querySelector(`#load-status`);t.hidden=!1,t.classList.add(`load-error`),t.setAttribute(`role`,`alert`),t.innerHTML=`<strong>The 3D viewer could not start</strong><span>${X(e.message)} A browser with WebGL enabled is required. The reference panels remain available.</span><button id="reload-viewer">Reload the viewer</button>`,t.querySelector(`#reload-viewer`).onclick=()=>location.reload()}