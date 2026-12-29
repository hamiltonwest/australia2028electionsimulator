// The join between the main menu's desk and what opens from it. The menu leaves a camera here, the binder or shop picks it up,
// waits unseen until the camera has brought its own object to the same place on screen, then carries on from there.
export type Seam={/** Bring the desk's object to where this one is. Settles when it is there. */arrive:(el:HTMLElement)=>Promise<void>,/** Ride back down with it before closing. */leave?:(el:HTMLElement)=>Promise<void>,/** What opened has closed. */back:()=>void}
let left:Seam|undefined
export const leaveSeam=(s:Seam|undefined)=>{left=s}
export const takeSeam=()=>{const s=left;left=undefined;return s}
