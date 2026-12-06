function Doors({leftRef, rightRef}) {
    
  return (
    <div className='flex h-screen w-full overflow-x-hidden'>
        <span ref={leftRef} className='bg-[url(/imgs/img10.jpg)] bg-cover bg-center w-full h-screen flex justify-center items-center'>
          <div className='text-6xl relative -top-25 p-5 backdrop-blur-md rounded-3xl'>
            Cafe
          </div>
        </span>
        <span ref={rightRef} className='bg-[url(/imgs/img10.jpg)] bg-cover bg-center w-full h-screen flex justify-center items-center'>
          <div className='text-4xl relative top-25 p-5 backdrop-blur-md rounded-3xl'>
            Manager
          </div>
        </span>
    </div>
  )
}

export default Doors