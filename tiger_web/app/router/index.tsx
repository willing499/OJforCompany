import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Home from '../pages/Home';
import SolutionsPage from '../pages/Solutions';

import Biomechanics from '../pages/Solutions/Biomechanics';
import Structural from '../pages/Solutions/Structural';
import Aerospace from '../pages/Solutions/Aerospace';
import Electronics from '../pages/Solutions/Electronics';
import Ships from '../pages/Solutions/Ships';
import General from '../pages/Solutions/General';
import Turbomachinery from '../pages/Solutions/Turbomachinery';
import ServicesPage from '../pages/Services';
import ContactPage from '../pages/Contact';
import About from '../components/About';
import CareersPage from '../pages/careers';
import LoginLogs from '../pages/admin/LoginLogs';
import ContactMessages from '../pages/admin/ContactMessages';


import ContinuousSurface from '../pages/Features/ContinuousSurface.tsx';
import TetrahedralMesh from '../pages/Features/TetrahedralMesh.tsx';
import SurfaceRemeshing from '../pages/Features/SurfaceRemeshing.tsx';
import BoundaryLayer from '../pages/Features/BoundaryLayer.tsx';



import SurfaceWrapping from '../pages/Features/SurfaceWrapping.tsx';
import DiscreteToolkit from '../pages/Features/DiscreteToolkit.tsx';
// import AdvancingFront from '../pages/Features/AdvancingFront.tsx';
// import FullLayerPrism from '../pages/Features/FullLayerPrism.tsx';
// import StructuredMesh from '../pages/Features/StructuredMesh';
 import GeometryEngine from '../pages/Features/GeometryEngine.tsx';
import SizingControl from '../pages/Features/SizingControl';
// import OctreeWrapping from '../pages/Features/OctreeWrapping.tsx';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'solutions',
        element: <SolutionsPage />,
      },
      
      {
        path: 'solutions/biomechanics',
        element: <Biomechanics />,
      },
      {
        path: 'solutions/structural',
        element: <Structural />,
      },
      {
        path: 'solutions/aerospace',
        element: <Aerospace />,
      },
      {
        path: 'solutions/electronics',
        element: <Electronics />,
      },
      {
        path: 'solutions/ships',
        element: <Ships />,
      },
      {
        path: 'solutions/general',
        element: <General />,
      },
      {
        path: 'solutions/turbomachinery',
        element: <Turbomachinery />,
      },

      {
        path: 'Features/ContinuousSurface',
        element: <ContinuousSurface />,
      },
      {
        path: 'Features/BoundaryLayer',
        element: <BoundaryLayer />,
      },
      
      // {
      //   path: 'Features/BoundaryLayer/AdvancingFront',
      //   element: <AdvancingFront />,
      // },
      // {
      //   path: 'Features/BoundaryLayer/FullLayerPrism',
      //   element: <FullLayerPrism />,
      // },
      // {
      //   path: 'Features/StructuredMesh',
      //   element: <StructuredMesh />,
      // },
      {
        path: 'Features/SurfaceWrapping',
        element: <SurfaceWrapping />,
      },
      {
        path: 'Features/DiscreteToolkit',
        element: <DiscreteToolkit />,
      },
      {
        path: 'Features/GeometryEngine',
        element: <GeometryEngine />,
      },
      {
        path: 'Features/SizingControl',
        element: <SizingControl />,
      },
      // {
      //   path: 'Features/OctreeWrapping',
      //   element: <OctreeWrapping />,
      // },


      {
        path: 'Features/TetrahedralMesh',
        element: <TetrahedralMesh />,
      },
      {
        path: 'Features/SurfaceRemeshing',
        element: <SurfaceRemeshing />,
      },

      {
        path: 'services',
        element: <ServicesPage />,
      },
      {
        path: 'about',
        element: <About />,
      },
      {
        path: 'contact',
        element: <ContactPage />,
      },
      {
        path: 'careers',
        element: <CareersPage />,
      },
      {
        path: 'admin/logins',
        element: <LoginLogs />,
      },
      {
        path: 'admin/contacts',
        element: <ContactMessages />,
      },
    ],
  },
]);

